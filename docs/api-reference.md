# API Reference

All API responses use `{ "success": true, "data": ... }` or an error object with `code` and `message`.

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password` (generic response; local development logs reset links when SMTP is not configured)
- `POST /api/auth/reset-password` (single-use, expiring token)
- `GET /api/auth/me`
- `POST /api/auth/logout`

Password reset email delivery uses SMTP when configured. In production, set `SMTP_HOST` and `SMTP_FROM` (and provider-specific port, secure, and credentials); requests fail with a service-unavailable error if delivery is not configured. Tokens are stored as SHA-256 hashes and expire according to `PASSWORD_RESET_TTL_MINUTES`. Email verification endpoints are not enabled because the current account model does not support verification.

Core:

- `GET|POST /api/projects`
- `PATCH|POST /api/projects/:id`
- `GET|POST /api/environments`
- `GET|PUT /api/projects/:projectId/process`
- `GET|POST /api/releases`
- `POST /api/releases/:id/publish`
- `POST /api/releases/:id/readiness`
- `POST /api/deployments`
- `POST /api/deployments/:id/execute`
- `GET /api/tasks/:id`
- `GET|POST /api/approvals`
- `GET /api/dashboard`
- `POST /api/contact` (public, validated and persisted; does not send email)
