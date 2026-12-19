import mongoose from 'mongoose';

const environmentSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  name: { type: String, required: true, trim: true },
  identifier: { type: String, required: true, trim: true, lowercase: true },
  type: { type: String, enum: ['DEVELOPMENT', 'TESTING', 'STAGING', 'PRODUCTION'], required: true },
  description: { type: String, default: '' },
  health: { type: String, enum: ['HEALTHY', 'DEGRADED', 'UNHEALTHY', 'UNKNOWN'], default: 'UNKNOWN' },
  approvalRequired: { type: Boolean, default: false },
  projects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }]
}, { timestamps: true });
environmentSchema.index({ organization: 1, identifier: 1 }, { unique: true });
export default mongoose.model('Environment', environmentSchema);
