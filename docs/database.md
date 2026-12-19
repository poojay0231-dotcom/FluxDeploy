# Database Design

MongoDB collections use organization references for tenant isolation.

- Organization, User, Team
- Project, ProjectGroup
- Environment, Lifecycle, Channel
- DeploymentProcess, Release
- ReadinessEvaluation, Approval
- Deployment, DeploymentStepExecution, Task, TaskLog
- Variable, DeploymentTarget
- Runbook, Tenant, Policy, Incident, AuditLog
- ContactSubmission (public contact requests; no email delivery is performed)

Unique constraints include organization/project identifiers, organization/environment identifiers, project release versions and organization deployment idempotency keys.
