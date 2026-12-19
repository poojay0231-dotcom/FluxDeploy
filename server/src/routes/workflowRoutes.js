import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  decideApproval, evaluateReleaseReadiness, executeApprovedDeployment, getProcess,
  getTask, listApprovals, listDeployments, listReleases, requestDeployment,
  saveProcess, transitionRelease, createRelease
} from '../controllers/workflowController.js';

const router = Router();
router.use(authenticate);
router.get('/projects/:projectId/process', getProcess);
router.put('/projects/:projectId/process', authorize('ADMIN', 'DEVELOPER'), saveProcess);
router.get('/releases', listReleases);
router.get('/projects/:projectId/releases', listReleases);
router.post('/releases', authorize('ADMIN', 'DEVELOPER'), createRelease);
router.post('/releases/:id/:action', authorize('ADMIN', 'DEVELOPER'), transitionRelease);
router.post('/releases/:id/readiness', evaluateReleaseReadiness);
router.post('/deployments', authorize('ADMIN', 'DEVELOPER'), requestDeployment);
router.get('/deployments', listDeployments);
router.post('/deployments/:id/execute', authorize('ADMIN', 'DEVELOPER'), executeApprovedDeployment);
router.get('/tasks/:id', getTask);
router.get('/approvals', listApprovals);
router.post('/approvals/:id/decision', authorize('ADMIN', 'REVIEWER'), decideApproval);
export default router;
