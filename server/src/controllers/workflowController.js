import { z } from 'zod';
import Project from '../models/Project.js';
import Environment from '../models/Environment.js';
import DeploymentProcess from '../models/DeploymentProcess.js';
import Release from '../models/Release.js';
import ReadinessEvaluation from '../models/ReadinessEvaluation.js';
import Approval from '../models/Approval.js';
import Deployment from '../models/Deployment.js';
import Task from '../models/Task.js';
import DeploymentStepExecution from '../models/DeploymentStepExecution.js';
import TaskLog from '../models/TaskLog.js';
import AuditLog from '../models/AuditLog.js';
import { AppError } from '../utils/errors.js';
import { evaluateReadiness } from '../services/readinessService.js';
import { executeDeployment } from '../services/executionService.js';

const processSchema = z.object({
  name: z.string().min(2).optional(),
  steps: z.array(z.object({
    name: z.string().min(2),
    description: z.string().optional(),
    executionType: z.string().optional(),
    configuration: z.record(z.unknown()).optional(),
    order: z.number().int().min(0),
    required: z.boolean().optional(),
    enabled: z.boolean().optional(),
    timeoutSeconds: z.number().int().min(1).optional(),
    retries: z.number().int().min(0).max(5).optional()
  }))
});

export async function getProcess(req, res) {
  const process = await DeploymentProcess.findOne({ organization: req.organizationId, project: req.params.projectId }).sort({ version: -1 });
  res.json({ success: true, data: process });
}

export async function saveProcess(req, res) {
  const input = processSchema.parse(req.body);
  const project = await Project.findOne({ _id: req.params.projectId, organization: req.organizationId });
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  const latest = await DeploymentProcess.findOne({ organization: req.organizationId, project: project._id }).sort({ version: -1 });
  const process = await DeploymentProcess.create({
    organization: req.organizationId,
    project: project._id,
    name: input.name || 'Deployment Process',
    version: (latest?.version || 0) + 1,
    steps: input.steps
  });
  await AuditLog.create({ organization: req.organizationId, actor: req.user._id, action: 'PROCESS_SAVED', entityType: 'DeploymentProcess', entityId: process._id, metadata: { project: project._id, version: process.version } });
  res.status(201).json({ success: true, data: process });
}

export async function listReleases(req, res) {
  const filter = { organization: req.organizationId };
  if (req.params.projectId) filter.project = req.params.projectId;
  const items = await Release.find(filter).populate('project', 'name identifier').populate('createdBy', 'name').sort({ createdAt: -1 });
  res.json({ success: true, data: { items } });
}

const releaseSchema = z.object({
  project: z.string(),
  version: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._+-]*$/).min(1).max(100),
  channel: z.enum(['DEFAULT', 'BETA', 'HOTFIX']).optional(),
  notes: z.string().max(5000).optional(),
  packageReference: z.string().optional()
});

export async function createRelease(req, res) {
  const input = releaseSchema.parse(req.body);
  const project = await Project.findOne({ _id: input.project, organization: req.organizationId });
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  const process = await DeploymentProcess.findOne({ organization: req.organizationId, project: project._id }).sort({ version: -1 });
  const release = await Release.create({
    ...input,
    organization: req.organizationId,
    createdBy: req.user._id,
    status: 'DRAFT',
    processSnapshot: process ? process.toObject() : null
  });
  await AuditLog.create({ organization: req.organizationId, actor: req.user._id, action: 'RELEASE_CREATED', entityType: 'Release', entityId: release._id, metadata: { project: project._id, version: release.version } });
  res.status(201).json({ success: true, data: { id: release.id, ...release.toObject({ versionKey: false }) } });
}

export async function transitionRelease(req, res) {
  const release = await Release.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!release) throw new AppError('Release not found', 404, 'NOT_FOUND');
  const action = req.params.action;
  if (action === 'publish') {
    if (release.status !== 'DRAFT') throw new AppError('Only draft releases can be published', 409, 'INVALID_TRANSITION');
    release.status = 'READY_FOR_DEPLOYMENT';
  } else if (action === 'cancel') {
    if (!['DRAFT', 'CREATED', 'READY_FOR_DEPLOYMENT'].includes(release.status)) throw new AppError('Release cannot be cancelled', 409, 'INVALID_TRANSITION');
    release.status = 'CANCELLED';
  } else {
    throw new AppError('Unsupported release transition', 400, 'INVALID_TRANSITION');
  }
  await release.save();
  await AuditLog.create({ organization: req.organizationId, actor: req.user._id, action: `RELEASE_${action.toUpperCase()}`, entityType: 'Release', entityId: release._id, metadata: { status: release.status } });
  res.json({ success: true, data: release });
}

export async function evaluateReleaseReadiness(req, res) {
  const release = await Release.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!release) throw new AppError('Release not found', 404, 'NOT_FOUND');
  const environment = await Environment.findOne({ _id: req.body.environmentId, organization: req.organizationId });
  if (!environment) throw new AppError('Environment not found', 404, 'NOT_FOUND');
  const project = await Project.findOne({ _id: release.project, organization: req.organizationId });
  const evaluation = await evaluateReadiness({ organizationId: req.organizationId, project, release, environment });
  const record = await ReadinessEvaluation.create({
    organization: req.organizationId,
    project: project._id,
    release: release._id,
    environment: environment._id,
    checks: evaluation.checks,
    riskScore: evaluation.riskScore,
    blocked: evaluation.blocked,
    evaluatedBy: req.user._id
  });
  res.status(201).json({ success: true, data: record });
}

const deploymentSchema = z.object({
  projectId: z.string(),
  releaseId: z.string(),
  environmentId: z.string(),
  idempotencyKey: z.string().min(8).max(128)
});

export async function requestDeployment(req, res) {
  const input = deploymentSchema.parse(req.body);
  const existing = await Deployment.findOne({ organization: req.organizationId, idempotencyKey: input.idempotencyKey });
  if (existing) return res.json({ success: true, data: existing, duplicated: true });

  const [project, release, environment] = await Promise.all([
    Project.findOne({ _id: input.projectId, organization: req.organizationId }),
    Release.findOne({ _id: input.releaseId, organization: req.organizationId }),
    Environment.findOne({ _id: input.environmentId, organization: req.organizationId })
  ]);
  if (!project || !release || !environment) throw new AppError('Deployment resource not found', 404, 'NOT_FOUND');
  if (String(release.project) !== String(project._id)) throw new AppError('Release does not belong to project', 409, 'INVALID_DEPLOYMENT');

  const evaluation = await evaluateReadiness({ organizationId: req.organizationId, project, release, environment });
  if (evaluation.blocked) throw new AppError('Deployment blocked by mandatory readiness checks', 409, 'READINESS_BLOCKED');

  const readiness = await ReadinessEvaluation.create({
    organization: req.organizationId,
    project: project._id,
    release: release._id,
    environment: environment._id,
    checks: evaluation.checks,
    riskScore: evaluation.riskScore,
    blocked: evaluation.blocked,
    evaluatedBy: req.user._id
  });

  const process = release.processSnapshot;
  if (!process?.steps?.length) throw new AppError('Release has no deployment process snapshot', 409, 'PROCESS_MISSING');
  const requiresApproval = environment.type === 'PRODUCTION' || environment.approvalRequired;
  const deployment = await Deployment.create({
    organization: req.organizationId,
    project: project._id,
    release: release._id,
    environment: environment._id,
    requester: req.user._id,
    readinessEvaluation: readiness._id,
    idempotencyKey: input.idempotencyKey,
    status: requiresApproval ? 'WAITING_FOR_APPROVAL' : 'QUEUED',
    processSnapshot: process
  });
  const task = await Task.create({
    organization: req.organizationId,
    deployment: deployment._id,
    status: requiresApproval ? 'WAITING_FOR_APPROVAL' : 'QUEUED'
  });

  let approval = null;
  if (requiresApproval) {
    approval = await Approval.create({
      organization: req.organizationId,
      project: project._id,
      release: release._id,
      environment: environment._id,
      deployment: deployment._id,
      requester: req.user._id,
      readinessEvaluation: readiness._id
    });
    deployment.approval = approval._id;
    await deployment.save();
  }
  await AuditLog.create({ organization: req.organizationId, actor: req.user._id, action: 'DEPLOYMENT_REQUESTED', entityType: 'Deployment', entityId: deployment._id, metadata: { status: deployment.status } });

  if (!requiresApproval) {
    await executeDeployment(deployment._id, { fast: true });
  }
  res.status(201).json({
    success: true,
    data: {
      deployment: { id: deployment.id, ...deployment.toObject({ versionKey: false }) },
      task: { id: task.id, ...task.toObject({ versionKey: false }) },
      approval: approval ? { id: approval.id, ...approval.toObject({ versionKey: false }) } : null
    }
  });
}

export async function decideApproval(req, res) {
  const approval = await Approval.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!approval) throw new AppError('Approval not found', 404, 'NOT_FOUND');
  if (approval.status !== 'PENDING') throw new AppError('Approval already decided', 409, 'INVALID_TRANSITION');
  if (String(approval.requester) === String(req.user._id) && req.user.role !== 'ADMIN') {
    throw new AppError('Self-approved deployments are prohibited', 403, 'SELF_APPROVAL');
  }
  if (!['ADMIN', 'REVIEWER'].includes(req.user.role)) throw new AppError('Reviewer role required', 403, 'FORBIDDEN');
  const decision = z.enum(['APPROVED', 'REJECTED']).parse(req.body.decision);
  const reason = z.string().max(1000).optional().parse(req.body.reason);
  approval.status = decision;
  approval.reviewer = req.user._id;
  approval.reason = reason || '';
  await approval.save();

  const deployment = await Deployment.findById(approval.deployment);
  if (decision === 'REJECTED') {
    deployment.status = 'CANCELLED';
    await deployment.save();
    await Task.findOneAndUpdate({ deployment: deployment._id }, { $set: { status: 'CANCELLED', completedAt: new Date() } });
  } else {
    const [project, release, environment] = await Promise.all([
      Project.findById(deployment.project),
      Release.findById(deployment.release),
      Environment.findById(deployment.environment)
    ]);
    const readiness = await evaluateReadiness({ organizationId: req.organizationId, project, release, environment });
    if (readiness.blocked) {
      deployment.status = 'FAILED';
      await deployment.save();
      throw new AppError('Deployment became blocked after approval', 409, 'READINESS_BLOCKED');
    }
    deployment.status = 'QUEUED';
    await deployment.save();
    await Task.findOneAndUpdate({ deployment: deployment._id }, { $set: { status: 'QUEUED' } });
  }
  await AuditLog.create({ organization: req.organizationId, actor: req.user._id, action: `APPROVAL_${decision}`, entityType: 'Approval', entityId: approval._id, metadata: { reason: approval.reason } });
  res.json({ success: true, data: approval });
}

export async function executeApprovedDeployment(req, res) {
  const deployment = await Deployment.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!deployment) throw new AppError('Deployment not found', 404, 'NOT_FOUND');
  const approval = deployment.approval ? await Approval.findById(deployment.approval) : null;
  if (deployment.status === 'WAITING_FOR_APPROVAL') throw new AppError('Deployment is waiting for approval', 409, 'WAITING_FOR_APPROVAL');
  if (approval && approval.status !== 'APPROVED') throw new AppError('Deployment approval is not approved', 409, 'APPROVAL_REQUIRED');
  await executeDeployment(deployment._id, { fast: true });
  res.json({ success: true, data: await Deployment.findById(deployment._id) });
}

export async function getTask(req, res) {
  const task = await Task.findOne({ _id: req.params.id, organization: req.organizationId })
    .populate('deployment');
  if (!task) throw new AppError('Task not found', 404, 'NOT_FOUND');
  const [steps, logs] = await Promise.all([
    DeploymentStepExecution.find({ task: task._id }).sort({ order: 1 }),
    TaskLog.find({ task: task._id }).sort({ createdAt: 1 })
  ]);
  res.json({ success: true, data: { task, steps, logs } });
}

export async function listDeployments(req, res) {
  const items = await Deployment.find({ organization: req.organizationId })
    .populate('project', 'name identifier')
    .populate('release', 'version')
    .populate('environment', 'name type')
    .sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, data: { items } });
}

export async function listApprovals(req, res) {
  const items = await Approval.find({ organization: req.organizationId })
    .populate('project', 'name')
    .populate('release', 'version')
    .populate('environment', 'name type')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { items } });
}
