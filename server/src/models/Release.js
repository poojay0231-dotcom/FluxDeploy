import mongoose from 'mongoose';

const releaseSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  version: { type: String, required: true, trim: true },
  channel: { type: String, enum: ['DEFAULT', 'BETA', 'HOTFIX'], default: 'DEFAULT' },
  notes: { type: String, default: '' },
  packageReference: { type: String, default: '' },
  status: { type: String, enum: ['DRAFT', 'CREATED', 'READY_FOR_DEPLOYMENT', 'DEPLOYED', 'BLOCKED', 'FAILED', 'CANCELLED'], default: 'DRAFT' },
  processSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
  policySnapshot: { type: mongoose.Schema.Types.Mixed, default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
releaseSchema.index({ organization: 1, project: 1, channel: 1, version: 1 }, { unique: true });
export default mongoose.model('Release', releaseSchema);
