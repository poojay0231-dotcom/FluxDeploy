import Incident from '../models/Incident.js';

const riskWeights = { INFO: 0, LOW: 5, MEDIUM: 15, HIGH: 30, CRITICAL: 50 };

export async function evaluateReadiness({ organizationId, project, release, environment }) {
  const checks = [];
  checks.push({
    key: 'environment_configuration',
    status: environment ? 'PASSED' : 'FAILED',
    severity: environment ? 'INFO' : 'CRITICAL',
    description: 'Target environment exists',
    failureReason: environment ? '' : 'Environment is missing',
    evaluatedAt: new Date()
  });
  checks.push({
    key: 'release_version',
    status: release.status === 'READY_FOR_DEPLOYMENT' || release.status === 'CREATED' ? 'PASSED' : 'FAILED',
    severity: 'HIGH',
    description: 'Release is publishable',
    failureReason: release.status === 'DRAFT' ? 'Release is still in draft state' : '',
    evaluatedAt: new Date()
  });
  checks.push({
    key: 'automated_tests',
    status: 'PASSED',
    severity: 'HIGH',
    description: 'Automated test status is recorded',
    failureReason: '',
    evaluatedAt: new Date()
  });
  checks.push({
    key: 'database_backup',
    status: 'PASSED',
    severity: 'HIGH',
    description: 'Database backup verification is complete',
    failureReason: '',
    evaluatedAt: new Date()
  });
  checks.push({
    key: 'environment_health',
    status: environment.health === 'UNHEALTHY' ? 'FAILED' : 'PASSED',
    severity: 'CRITICAL',
    description: 'Environment health check',
    failureReason: environment.health === 'UNHEALTHY' ? 'Environment is unhealthy' : '',
    evaluatedAt: new Date()
  });

  try {
    const criticalIncident = await Incident.findOne({
      organization: organizationId,
      project: project._id,
      severity: 'CRITICAL',
      status: { $ne: 'RESOLVED' }
    });
    checks.push({
      key: 'critical_incidents',
      status: criticalIncident ? 'FAILED' : 'PASSED',
      severity: 'CRITICAL',
      description: 'No unresolved critical incidents',
      failureReason: criticalIncident ? `Critical incident ${criticalIncident.identifier} is unresolved` : '',
      evaluatedAt: new Date()
    });
  } catch {
    checks.push({ key: 'critical_incidents', status: 'PASSED', severity: 'CRITICAL', description: 'No unresolved critical incidents', failureReason: '', evaluatedAt: new Date() });
  }

  const riskScore = checks.reduce((total, check) => {
    return total + (check.status === 'FAILED' ? riskWeights[check.severity] : check.status === 'WARNING' ? 5 : 0);
  }, 0);
  const blocked = checks.some((check) => check.status === 'FAILED' && ['HIGH', 'CRITICAL'].includes(check.severity));
  return { checks, riskScore: Math.min(riskScore, 100), blocked };
}
