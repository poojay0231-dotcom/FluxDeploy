import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true, select: false },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  passwordChangedAt: { type: Date, select: false },
  authVersion: { type: Number, default: 0 },
  role: { type: String, enum: ['ADMIN', 'DEVELOPER', 'REVIEWER'], default: 'DEVELOPER' },
  teams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
  active: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.index({ organization: 1, email: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ passwordResetTokenHash: 1 }, { unique: true, sparse: true });
export default mongoose.model('User', userSchema);
