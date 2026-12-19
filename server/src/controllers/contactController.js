import { z } from 'zod';
import ContactSubmission from '../models/ContactSubmission.js';

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(120).optional().default(''),
  topic: z.enum(['PRODUCT', 'PRICING', 'INTEGRATION', 'OTHER']).default('OTHER'),
  message: z.string().trim().min(10).max(5000)
});

export async function createContactSubmission(req, res) {
  const input = contactSchema.parse(req.body);
  const submission = await ContactSubmission.create(input);
  res.status(201).json({
    success: true,
    data: {
      id: submission.id,
      status: submission.status,
      receivedAt: submission.createdAt
    }
  });
}
