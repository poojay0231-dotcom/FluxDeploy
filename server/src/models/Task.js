import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  deployment: { type: mongoose.Schema.Types.ObjectId, ref: 'Deployment', required: true, unique: true },
  status: { type: String, enum: ['QUEUED', 'RUNNING', 'WAITING_FOR_APPROVAL', 'SUCCEEDED', 'FAILED', 'CANCELLED', 'RECOVERY_REQUIRED'], default: 'QUEUED' },
  currentStep: { type: Number, default: 0 },
  retryCount: { type: Number, default: 0 },
  leaseUntil: Date,
  leaseOwner: String,
  startedAt: Date,
  completedAt: Date,
  error: String
}, { timestamps: true });
export default mongoose.model('Task', taskSchema);
