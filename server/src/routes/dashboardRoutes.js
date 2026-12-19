import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import Project from '../models/Project.js';
import Release from '../models/Release.js';
import Deployment from '../models/Deployment.js';
import Task from '../models/Task.js';
import Approval from '../models/Approval.js';
import Environment from '../models/Environment.js';
import Incident from '../models/Incident.js';

const router = Router();
router.get('/', authenticate, async (req, res) => {
  const organization = req.organizationId;
  const [
    totalProjects,
    totalReleases,
    successfulDeployments,
    failedDeployments,
    activeTasks,
    pendingApprovals,
    environments,
    recentDeployments,
    pendingApprovalItems,
    recentIncidents
  ] = await Promise.all([
    Project.countDocuments({ organization, archived: false }),
    Release.countDocuments({ organization }),
    Deployment.countDocuments({ organization, status: 'SUCCEEDED' }),
    Deployment.countDocuments({ organization, status: 'FAILED' }),
    Task.countDocuments({ organization, status: { $in: ['QUEUED', 'RUNNING', 'RECOVERY_REQUIRED'] } }),
    Approval.countDocuments({ organization, status: 'PENDING' }),
    Environment.countDocuments({ organization }),
    Deployment.find({ organization }).populate('project', 'name').populate('environment', 'name').sort({ createdAt: -1 }).limit(8),
    Approval.find({ organization, status: 'PENDING' }).populate('project', 'name').populate('environment', 'name').sort({ createdAt: -1 }).limit(8),
    Incident.find({ organization, status: { $ne: 'RESOLVED' } }).sort({ createdAt: -1 }).limit(8)
  ]);
  res.json({
    success: true,
    data: {
      totalProjects,
      totalReleases,
      successfulDeployments,
      failedDeployments,
      activeTasks,
      pendingApprovals,
      registeredEnvironments: environments,
      successRate: totalProjects ? Math.round((successfulDeployments / Math.max(successfulDeployments + failedDeployments, 1)) * 100) : 0,
      recentDeployments: recentDeployments.map((item) => ({
        id: item.id,
        status: item.status,
        projectName: item.project?.name || 'Unknown project',
        environmentName: item.environment?.name || 'Unknown environment'
      })),
      pendingApprovalItems: pendingApprovalItems.map((item) => ({
        id: item.id,
        projectName: item.project?.name || 'Unknown project',
        environmentName: item.environment?.name || 'Unknown environment'
      })),
      recentIncidents
    }
  });
});
export default router;
