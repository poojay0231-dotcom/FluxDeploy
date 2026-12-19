import mongoose from 'mongoose';

const contactSubmissionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  company: { type: String, trim: true, maxlength: 120, default: '' },
  topic: { type: String, enum: ['PRODUCT', 'PRICING', 'INTEGRATION', 'OTHER'], default: 'OTHER' },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  status: { type: String, enum: ['NEW', 'REVIEWED', 'CLOSED'], default: 'NEW' }
}, { timestamps: true });

contactSubmissionSchema.index({ createdAt: -1 });
export default mongoose.model('ContactSubmission', contactSubmissionSchema);
