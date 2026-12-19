import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  name: { type: String, required: true, trim: true },
  identifier: { type: String, required: true, trim: true, lowercase: true, match: /^[a-z0-9-]+$/ },
  description: { type: String, default: '' },
  repositoryUrl: { type: String, default: '' },
  technology: { type: String, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  team: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
  archived: { type: Boolean, default: false }
}, { timestamps: true });
projectSchema.index({ organization: 1, identifier: 1 }, { unique: true });
export default mongoose.model('Project', projectSchema);
