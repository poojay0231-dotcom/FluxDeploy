import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { archiveProject, createProject, getProject, listProjects, updateProject } from '../controllers/projectController.js';

const router = Router();
router.use(authenticate);
router.get('/', listProjects);
router.post('/', authorize('ADMIN', 'DEVELOPER'), createProject);
router.get('/:id', getProject);
router.patch('/:id', authorize('ADMIN', 'DEVELOPER'), updateProject);
router.post('/:id/archive', authorize('ADMIN'), archiveProject);
export default router;
