# MosaicLink — Architecture Overview

## Repository layout

```text
mosaiclink/
├── client/                         # Vite + React application shell
├── server/                         # Express API application
├── members/
│   ├── Member-01/                  # Shared product foundation and integration
│   ├── Member-02/                  # API client, setup, deployment, notifications
│   ├── Member-03/                  # Database and backend platform
│   ├── Member-04/                  # Authentication and profiles
│   ├── Member-05/                  # Communities and memberships
│   ├── Member-06/                  # Feed and conversations
│   ├── Member-07/                  # Events and opportunities
│   ├── Member-08/                  # Local directory
│   └── Member-09/                  # Administration and moderation
└── docs/                           # Shared architecture and team decisions
```

Each member workspace is the primary home for that member's owned feature code. The client and server folders contain only the application entry points and shared runtime configuration needed to compose those modules.

## Runtime boundaries

- The React/Vite client serves the web interface.
- The Express server exposes JSON endpoints under `/api/v1`.
- MongoDB stores users, communities, memberships, posts, comments, events, registrations, opportunities, applications, directory listings, reports and notifications.
- Member-owned feature modules register routes and UI components through agreed integration points; they should not create competing app instances or duplicate shared infrastructure.

## Initial API contract

Success:
```json
{ "success": true, "data": {}, "message": "Request completed." }
```

Failure:
```json
{ "success": false, "data": null, "message": "Request could not be completed.", "errors": [] }
```

## Security principles

- Passwords are hashed using a suitable password-hashing algorithm; plaintext passwords are never stored.
- Authentication is validated on the server for every protected request.
- Role and ownership checks happen in backend middleware or service logic.
- Request bodies are validated before database writes.
- Secrets are supplied through environment variables and excluded from Git.
- CORS is restricted to approved frontend origins.
- Sensitive moderation and account actions should be auditable.

## Product modules

1. Identity and profiles
2. Community discovery and membership
3. Social feed and conversations
4. Events and attendance
5. Opportunities and applications
6. Local business/service directory
7. Notifications
8. Reports, moderation and administration

## Current implementation boundary

The repository currently contains the initial brand-led landing experience, a minimal Express health endpoint, environment examples, a shared API client workspace and the numbered member ownership structure. Feature data shown on the landing page is demonstration content; it is not yet backed by MongoDB or live APIs. Authentication and feature modules are scheduled for subsequent phases.
