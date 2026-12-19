<h1 align="center">FluxDeploy</h1>

<p align="center">
  A MERN-based software release management and deployment orchestration platform.
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas%20%7C%20Local-47A248?logo=mongodb">
  <img alt="Stack" src="https://img.shields.io/badge/Stack-MERN-0A66C2">
  <img alt="Status" src="https://img.shields.io/badge/Status-MVP-orange">
</p>

> **Note:** Deployment execution in FluxDeploy is **simulated**. The platform does not contact any real infrastructure.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Password Reset](#password-reset)
- [Demo Behavior](#demo-behavior)
- [Public Website](#public-website)
- [Documentation](#documentation)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)

## Overview

FluxDeploy helps teams plan, review, and track software releases and deployments in one place. It models the full release workflow, including organizations, role-based users, and simulated deployment runs, so the process can be demonstrated and developed without touching real infrastructure.

<!-- TODO: Add a screenshot or GIF of the dashboard -->
<!-- ![FluxDeploy dashboard](docs/images/dashboard.png) -->

## Features

- **Release management:** create and track software releases through a defined workflow.
- **Deployment orchestration (simulated):** run deployments end to end without contacting infrastructure.
- **Organizations and roles:** registration creates an organization with an `ADMIN` user; `Reviewer` and `Developer` roles are supported.
- **Authentication:** account registration, sign-in, and single-use password reset tokens.
- **Public website:** platform, solutions, pricing, integrations, resources, documentation, blog, and contact pages.
- **Contact capture:** contact requests are stored in MongoDB (no email is sent).

## Tech Stack

| Layer      | Technology                    |
| ---------- | ----------------------------- |
| Frontend   | React                         |
| Backend    | Node.js, Express               |
| Database   | MongoDB (local or Atlas)      |

<!-- TODO: Confirm or adjust the stack table (e.g., Vite, Mongoose, JWT) -->

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- MongoDB (local instance) **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) connection URI

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/poojay0231-dotcom/FluxDeploy.git
cd FluxDeploy

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# then edit .env with your values

# 4. Start the development server
npm run dev
```

## Environment Variables

All variables are documented in [`.env.example`](.env.example). Copy it to `.env` and adjust the values for your environment.

## Password Reset

| Environment                         | Behavior                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------ |
| Development (SMTP not configured)   | Reset links are logged locally to the console.                           |
| Production                          | SMTP is required; reset requests fail without it.                        |

**Production requirements**

- `SMTP_HOST` and `SMTP_FROM` are required.
- Configure `SMTP_PORT` and `SMTP_SECURE` as needed.
- Set `SMTP_USER` and `SMTP_PASS` if your provider requires authentication.
- `PASSWORD_RESET_TTL_MINUTES` sets the lifetime of the single-use reset token (1 to 1440 minutes).

> **Warning:** Never use development link logging in production.

Email verification is not currently part of the account workflow.

## Demo Behavior

Registering an account creates a new organization and an `ADMIN` user. Reviewer and Developer roles become available only after the user-management feature is used to add more users.

## Public Website

The public website is served at `/` and includes these routes:

- Platform, Solutions, Pricing, Integrations
- Resources, Documentation, Blog
- Contact, Sign in, Register

Contact requests are saved in the `contactsubmissions` MongoDB collection. No email is sent. Third-party integrations and commercial pricing are clearly marked as *planned* or *coming soon*.

## Documentation

| Document | Description |
| --- | --- |
| [Architecture](https://github.com/poojay0231-dotcom/FluxDeploy/blob/feature/new-project/docs/architecture.md) | System design and components |
| [Database](https://github.com/poojay0231-dotcom/FluxDeploy/blob/feature/new-project/docs/database.md) | Data models and collections |
| [API Reference](https://github.com/poojay0231-dotcom/FluxDeploy/blob/feature/new-project/docs/api-reference.md) | REST endpoints |
| [Deployment Workflow](https://github.com/poojay0231-dotcom/FluxDeploy/blob/feature/new-project/docs/deployment-workflow.md) | How releases move through stages |
| [Testing](https://github.com/poojay0231-dotcom/FluxDeploy/blob/feature/new-project/docs/testing.md) | Test strategy and how to run tests |
| [Code0 Usage](https://github.com/poojay0231-dotcom/FluxDeploy/blob/feature/new-project/docs/code0-usage.md) | Code0 usage notes |

## Known Limitations

- Deployment execution is simulated and does not contact infrastructure.
- Task polling and WebSockets are not yet implemented.
- Multi-tenancy and advanced workflow integrations remain MVP extensions.

## Roadmap

- [ ] Real-time deployment status (task polling / WebSockets)
- [ ] Multi-tenancy
- [ ] Advanced workflow integrations
- [ ] Email verification

## License

<!-- TODO: Add a license, e.g. MIT -->

## Author

**Yarnagula Pooja** · [GitHub](https://github.com/poojay0231-dotcom) · [LinkedIn](https://linkedin.com/in/pooja-yarnagula-2b904a398)
