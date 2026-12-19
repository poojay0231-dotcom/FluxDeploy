import mongoose from 'mongoose';

const checkSchema = new mongoose.Schema({
  key: String,
  status: { type: String, enum: ['PASSED', 'FAILED', 'WARNING'], required: true },
  severity: { type: String, enum: ['INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], required: true },
  description: String,
  failureReason: String,
  evaluatedAt: { type: Date, default: Date.now }
}, { _id: false });

const readinessSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  release: { type: mongoose.Schema.Types.ObjectId, ref: 'Release', required: true },
  environment: { type: mongoose.Schema.Types.ObjectId, ref: 'Environment', required: true },
  checks: [checkSchema],
  riskScore: { type: Number, required: true, min: 0, max: 100 },
  blocked: { type: Boolean, required: true },
  evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
readinessSchema.index({ organization: 1, release: 1, environment: 1, createdAt: -1 });
export default mongoose.model('ReadinessEvaluation', readinessSchema);
