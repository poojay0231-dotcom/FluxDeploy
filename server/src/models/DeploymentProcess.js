import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  executionType: { type: String, default: 'SIMULATED' },
  configuration: { type: mongoose.Schema.Types.Mixed, default: {} },
  order: { type: Number, required: true, min: 0 },
  required: { type: Boolean, default: true },
  enabled: { type: Boolean, default: true },
  timeoutSeconds: { type: Number, default: 30, min: 1 },
  retries: { type: Number, default: 0, min: 0, max: 5 }
}, { _id: true });

const processSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  name: { type: String, required: true, default: 'Deployment Process' },
  version: { type: Number, required: true, default: 1 },
  steps: [stepSchema]
}, { timestamps: true });
processSchema.index({ organization: 1, project: 1, version: 1 }, { unique: true });
export default mongoose.model('DeploymentProcess', processSchema);
