import mongoose from 'mongoose';

const stepExecutionSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  deployment: { type: mongoose.Schema.Types.ObjectId, ref: 'Deployment', required: true, index: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  stepId: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  order: { type: Number, required: true },
  status: { type: String, enum: ['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'SKIPPED', 'CANCELLED'], default: 'PENDING' },
  output: { type: String, default: '' },
  errorMessage: { type: String, default: '' },
  retryCount: { type: Number, default: 0 },
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });
stepExecutionSchema.index({ deployment: 1, order: 1 }, { unique: true });
export default mongoose.model('DeploymentStepExecution', stepExecutionSchema);
