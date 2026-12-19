import mongoose from 'mongoose';

const deploymentSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  release: { type: mongoose.Schema.Types.ObjectId, ref: 'Release', required: true },
  environment: { type: mongoose.Schema.Types.ObjectId, ref: 'Environment', required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approval: { type: mongoose.Schema.Types.ObjectId, ref: 'Approval' },
  readinessEvaluation: { type: mongoose.Schema.Types.ObjectId, ref: 'ReadinessEvaluation' },
  idempotencyKey: { type: String, required: true },
  status: { type: String, enum: ['QUEUED', 'RUNNING', 'WAITING_FOR_APPROVAL', 'SUCCEEDED', 'FAILED', 'CANCELLED', 'RECOVERY_REQUIRED'], default: 'QUEUED' },
  processSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });
deploymentSchema.index({ organization: 1, idempotencyKey: 1 }, { unique: true });
deploymentSchema.index({ organization: 1, status: 1, createdAt: -1 });
export default mongoose.model('Deployment', deploymentSchema);
