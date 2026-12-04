# MosaicLink — Architecture Overview

## Repository layout

```text
mosaiclink/
├── client/                         # Vite + React application shell
├── server/                         # Express API application
├── members/
│   ├── Member-01/                  # Brand, design system and integration
│   ├── Member-02/                  # API client, setup, frontend hosting and notifications UI
│   ├── Member-03/                  # Database and backend platform
│   ├── Member-04/                  # Authentication and profiles
│   ├── Member-05/                  # Communities and memberships
│   ├── Member-06/                  # Feed, conversations and report entry point
│   ├── Member-07/                  # Events and opportunities
│   ├── Member-08/                  # Local directory
│   └── Member-09/                  # Moderation and administration
└── docs/                           # Shared architecture and team decisions
```

Each numbered member workspace is the primary home for that member's owned feature code. The client and server folders contain the composition points and shared runtime configuration.

## Runtime boundaries

- React/Vite serves the responsive web application.
- Express exposes JSON endpoints under `/api/v1`.
- MongoDB stores users, communities, memberships, posts, comments, events, registrations, opportunities, applications, business listings, reports and notifications.
- Feature modules export routers and UI components; the shared application mounts and composes them.
- The shared API client sends the HTTP-only session cookie with authenticated requests.

## Shared response contract

Success:
```json
{ "success": true, "data": {}, "message": "Request completed." }
```

Failure:
```json
{ "success": false, "data": null, "message": "Request could not be completed." }
```

## Security principles

- Passwords are hashed; plaintext passwords are never stored.
- Protected requests are authenticated on the server.
- Role and ownership checks happen in backend middleware or feature logic.
- Request bodies and identifiers are validated before database writes.
- Secrets are supplied through environment variables and excluded from Git.
- CORS is restricted to the configured frontend origin.
- Reports and moderation decisions are stored for later review.

## Product modules

1. Identity and profiles
2. Community discovery and membership
3. Social feed, comments and reactions
4. Events and attendance
5. Opportunities and applications
6. Local business/service directory
7. Notifications
8. Reports, moderation and administration

## Implementation status

The repository now contains the responsive MosaicLink landing experience, database-backed API modules for identity, communities, feed, events, opportunities and directory listings, plus notifications and report moderation endpoints. The interface includes sample cards when live data is not available; those samples are clearly marked as previews.

A configured MongoDB instance is still required to verify complete database-backed user journeys. Hosting configuration is included, but deployment URLs must only be added after the services are actually deployed and tested.
