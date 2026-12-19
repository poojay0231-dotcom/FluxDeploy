import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  identifier: { type: String, required: true, trim: true, lowercase: true, match: /^[a-z0-9-]+$/ },
  settings: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

organizationSchema.index({ identifier: 1 }, { unique: true });
export default mongoose.model('Organization', organizationSchema);
