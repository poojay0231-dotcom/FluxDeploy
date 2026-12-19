import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { createEnvironment, listEnvironments, updateEnvironment } from '../controllers/environmentController.js';

const router = Router();
router.use(authenticate);
router.get('/', listEnvironments);
router.post('/', authorize('ADMIN', 'DEVELOPER'), createEnvironment);
router.patch('/:id', authorize('ADMIN', 'DEVELOPER'), updateEnvironment);
export default router;
