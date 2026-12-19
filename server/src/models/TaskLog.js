import mongoose from 'mongoose';

const taskLogSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
  deployment: { type: mongoose.Schema.Types.ObjectId, ref: 'Deployment', required: true },
  level: { type: String, enum: ['INFO', 'WARN', 'ERROR'], default: 'INFO' },
  message: { type: String, required: true, maxlength: 5000 }
}, { timestamps: true });
export default mongoose.model('TaskLog', taskLogSchema);
