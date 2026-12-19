import mongoose from 'mongoose';

const approvalSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  release: { type: mongoose.Schema.Types.ObjectId, ref: 'Release', required: true },
  environment: { type: mongoose.Schema.Types.ObjectId, ref: 'Environment', required: true },
  deployment: { type: mongoose.Schema.Types.ObjectId, ref: 'Deployment' },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  readinessEvaluation: { type: mongoose.Schema.Types.ObjectId, ref: 'ReadinessEvaluation' },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  reason: { type: String, default: '' }
}, { timestamps: true });
approvalSchema.index({ organization: 1, status: 1, createdAt: -1 });
export default mongoose.model('Approval', approvalSchema);
