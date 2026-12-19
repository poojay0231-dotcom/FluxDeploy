# ReleasePilot Architecture

ReleasePilot is a MERN release-management platform. Express provides a secured REST API; Mongoose persists all workflow state; React provides the authenticated application shell.

## Engineering invariants

- Every organization-scoped query includes `organization`.
- Backend middleware and services enforce role and resource authorization.
- Release process, policy and readiness snapshots are immutable after creation.
- Deployment state transitions use explicit state machines.
- A deployment's idempotency key has a unique organization-level constraint.
- Variables marked sensitive are AES-GCM encrypted and omitted from API DTOs.
- Deployment tasks progress in MongoDB; server restarts recover persisted work safely.
- Mandatory readiness failures block deployment independently of risk score.
- Approval validity and readiness are revalidated immediately before execution.

## Transaction boundaries

MongoDB transactions are used for release publication, approval decisions and deployment request creation. Deployment step execution uses optimistic task-state updates and one-step-at-a-time persistence rather than a long-running transaction.

## Recovery

A task is recovered only when its persisted state is `QUEUED`, `RUNNING` or `RECOVERY_REQUIRED`. Recovery claims a task by atomically setting `RUNNING` and an execution lease. It continues only from step executions that are not already complete.
