# Deployment Workflow

1. Create a project and deployment process.
2. Create and publish a release; the process is snapshotted on the release.
3. Evaluate readiness for an environment.
4. Request a deployment with a unique idempotency key.
5. Production deployments create an approval and enter `WAITING_FOR_APPROVAL`.
6. A reviewer approves or rejects the request.
7. Approved work is revalidated and executed sequentially.
8. Task and step state are persisted during execution.
9. Deployment history and audit records remain available.

Execution is simulated and does not provision infrastructure.
