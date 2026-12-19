import { z } from 'zod';
import Project from '../models/Project.js';
import AuditLog from '../models/AuditLog.js';
import { AppError } from '../utils/errors.js';

const projectSchema = z.object({
  name: z.string().min(2).max(100),
  identifier: z.string().regex(/^[a-z0-9-]+$/).min(2).max(50),
  description: z.string().max(2000).optional(),
  repositoryUrl: z.string().url().or(z.literal('')).optional(),
  technology: z.string().max(100).optional()
});

async function audit(req, action, entity) {
  await AuditLog.create({
    organization: req.organizationId,
    actor: req.user._id,
    action,
    entityType: 'Project',
    entityId: entity._id,
    metadata: { name: entity.name }
  });
}

export async function listProjects(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const filter = { organization: req.organizationId };
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
  if (req.query.archived !== undefined) filter.archived = req.query.archived === 'true';
  const [items, total] = await Promise.all([
    Project.find(filter).populate('owner', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Project.countDocuments(filter)
  ]);
  res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}

export async function createProject(req, res) {
  const input = projectSchema.parse(req.body);
  const project = await Project.create({ ...input, organization: req.organizationId, owner: req.user._id });
  await audit(req, 'PROJECT_CREATED', project);
  res.status(201).json({ success: true, data: { id: project.id, ...project.toObject({ versionKey: false }) } });
}

export async function getProject(req, res) {
  const project = await Project.findOne({ _id: req.params.id, organization: req.organizationId }).populate('owner', 'name email');
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  res.json({ success: true, data: project });
}

export async function updateProject(req, res) {
  const input = projectSchema.partial().parse(req.body);
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, organization: req.organizationId },
    { $set: input },
    { new: true, runValidators: true }
  );
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  await audit(req, 'PROJECT_UPDATED', project);
  res.json({ success: true, data: project });
}

export async function archiveProject(req, res) {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, organization: req.organizationId },
    { $set: { archived: true } },
    { new: true }
  );
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  await audit(req, 'PROJECT_ARCHIVED', project);
  res.json({ success: true, data: project });
}
