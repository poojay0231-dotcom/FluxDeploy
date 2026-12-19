# ReleasePilot

ReleasePilot is a MERN-based software release management and deployment orchestration platform with simulated deployment execution.

## Local setup

1. Install Node.js 20+ and MongoDB or use a MongoDB Atlas URI.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and configure it.
4. Run `npm run dev`.

## Documentation

- [Architecture](docs/architecture.md)
- [Database](docs/database.md)
- [API reference](docs/api-reference.md)
- [Deployment workflow](docs/deployment-workflow.md)
- [Testing](docs/testing.md)
- [Code0 usage](docs/code0-usage.md)

## Environment variables

See `.env.example`.

Password reset links are logged locally when SMTP is not configured outside production. Production password-reset requests require `SMTP_HOST` and `SMTP_FROM`; configure `SMTP_PORT`, `SMTP_SECURE`, and, when needed, `SMTP_USER`/`SMTP_PASS` for the provider. `PASSWORD_RESET_TTL_MINUTES` controls the single-use token lifetime (1–1440 minutes). Never use development link logging in production. Email verification is not currently part of the existing account workflow.

## Demo behavior

Registration creates an organization and an `ADMIN` user. Use Reviewer or Developer roles only after the user-management implementation creates additional users.

## Known limitations

- Deployment execution is simulated and does not contact infrastructure.
- Task polling and WebSockets are not yet implemented.
- Multi-tenancy and advanced workflow integrations remain MVP extensions.

## Public website

The public website is available at `/` and includes platform, solutions, pricing, integrations, resources, documentation, blog, contact, sign-in and registration routes. Contact requests are persisted in the `contactsubmissions` MongoDB collection; no email is sent. Third-party integrations and commercial prices are explicitly marked as planned or coming soon.
