import { z } from 'zod';
import Environment from '../models/Environment.js';
import AuditLog from '../models/AuditLog.js';
import { AppError } from '../utils/errors.js';

const environmentSchema = z.object({
  name: z.string().min(2).max(100),
  identifier: z.string().regex(/^[a-z0-9-]+$/).min(2).max(50),
  type: z.enum(['DEVELOPMENT', 'TESTING', 'STAGING', 'PRODUCTION']),
  description: z.string().max(2000).optional(),
  approvalRequired: z.boolean().optional(),
  projects: z.array(z.string()).optional()
});

export async function listEnvironments(req, res) {
  const items = await Environment.find({ organization: req.organizationId }).populate('projects', 'name identifier').sort({ name: 1 });
  res.json({ success: true, data: { items } });
}

export async function createEnvironment(req, res) {
  const input = environmentSchema.parse(req.body);
  const environment = await Environment.create({ ...input, organization: req.organizationId });
  await AuditLog.create({
    organization: req.organizationId,
    actor: req.user._id,
    action: 'ENVIRONMENT_CREATED',
    entityType: 'Environment',
    entityId: environment._id,
    metadata: { name: environment.name, type: environment.type }
  });
  res.status(201).json({ success: true, data: { id: environment.id, ...environment.toObject({ versionKey: false }) } });
}

export async function updateEnvironment(req, res) {
  const input = environmentSchema.partial().parse(req.body);
  const environment = await Environment.findOneAndUpdate(
    { _id: req.params.id, organization: req.organizationId },
    { $set: input },
    { new: true, runValidators: true }
  );
  if (!environment) throw new AppError('Environment not found', 404, 'NOT_FOUND');
  res.json({ success: true, data: environment });
}
