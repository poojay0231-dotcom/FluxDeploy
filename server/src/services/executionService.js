import Deployment from '../models/Deployment.js';
import Task from '../models/Task.js';
import DeploymentStepExecution from '../models/DeploymentStepExecution.js';
import TaskLog from '../models/TaskLog.js';
import AuditLog from '../models/AuditLog.js';

async function log(task, deployment, level, message) {
  await TaskLog.create({ organization: task.organization, task: task._id, deployment: deployment._id, level, message });
}

export async function executeDeployment(deploymentId, options = {}) {
  const deployment = await Deployment.findById(deploymentId);
  if (!deployment) return;

  const task = await Task.findOne({ deployment: deployment._id });
  if (!task || ['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(task.status)) return;

  task.status = 'RUNNING';
  task.startedAt ||= new Date();
  task.error = undefined;
  await task.save();
  deployment.status = 'RUNNING';
  deployment.startedAt ||= new Date();
  await deployment.save();
  await log(task, deployment, 'INFO', 'Deployment task started');

  const steps = deployment.processSnapshot?.steps || [];
  for (const step of steps.sort((a, b) => a.order - b.order)) {
    if (!step.enabled) continue;
    let execution = await DeploymentStepExecution.findOne({ deployment: deployment._id, stepId: step._id });
    if (!execution) {
      execution = await DeploymentStepExecution.create({
        organization: deployment.organization,
        deployment: deployment._id,
        task: task._id,
        stepId: step._id,
        name: step.name,
        order: step.order,
        status: 'PENDING'
      });
    }
    if (execution.status === 'SUCCEEDED') continue;

    execution.status = 'RUNNING';
    execution.startedAt = new Date();
    await execution.save();
    task.currentStep = step.order;
    await task.save();
    await log(task, deployment, 'INFO', `Executing step: ${step.name}`);

    await new Promise((resolve) => setTimeout(resolve, options.fast ? 20 : 180));
    const shouldFail = Boolean(step.configuration?.simulateFailure);
    if (shouldFail) {
      execution.status = 'FAILED';
      execution.errorMessage = 'Controlled deployment failure simulation';
      execution.completedAt = new Date();
      await execution.save();
      await log(task, deployment, 'ERROR', `${step.name} failed: Controlled deployment failure simulation`);
      task.status = 'FAILED';
      task.error = 'Controlled deployment failure simulation';
      task.completedAt = new Date();
      await task.save();
      deployment.status = 'FAILED';
      deployment.completedAt = new Date();
      await deployment.save();
      await AuditLog.create({
        organization: deployment.organization,
        actor: deployment.requester,
        action: 'DEPLOYMENT_FAILED',
        entityType: 'Deployment',
        entityId: deployment._id,
        metadata: { step: step.name }
      });
      return;
    }

    execution.status = 'SUCCEEDED';
    execution.output = `${step.name} completed successfully in simulated execution mode`;
    execution.completedAt = new Date();
    await execution.save();
    await log(task, deployment, 'INFO', `${step.name} completed successfully`);
  }

  task.status = 'SUCCEEDED';
  task.completedAt = new Date();
  await task.save();
  deployment.status = 'SUCCEEDED';
  deployment.completedAt = new Date();
  await deployment.save();
  await log(task, deployment, 'INFO', 'Deployment completed successfully');
  await AuditLog.create({
    organization: deployment.organization,
    actor: deployment.requester,
    action: 'DEPLOYMENT_SUCCEEDED',
    entityType: 'Deployment',
    entityId: deployment._id,
    metadata: { status: 'SUCCEEDED' }
  });
}
