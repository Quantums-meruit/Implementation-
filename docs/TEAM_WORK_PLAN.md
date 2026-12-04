# MosaicLink — Team Work Plan

This plan assigns nine placeholder workspaces. Members can replace the numbered labels with their names later. Each member should make their own commits and pull requests from their own GitHub account; shared work must not be falsely attributed.

## Product direction

MosaicLink is a multi-community platform for discovering and managing communities, building relationships, sharing useful content, finding local services, and taking part in events and opportunities.

The new implementation is product-led. The original CommunityLink repository remains the historical contribution record; it is not the technical base of this application. Existing work may be studied for ideas, but copying code requires a clear provenance note and must never rewrite or replace the original repository history.

## Ownership and workload

| Workspace | Main ownership | Deliverables |
|---|---|---|
| Member-01 | Product foundation and integration | Brand/design system, shared layout, navigation, accessibility baseline, route shell, integration coordination and release checklist |
| Member-02 | Developer experience and frontend integration | Frontend environment example, shared API client, Windows/PowerShell setup guide, frontend hosting, API connectivity checks, guided notification centre |
| Member-03 | Backend platform | MongoDB/Mongoose setup, connection lifecycle, shared API response shape, error handling, environment validation, indexes/seed strategy, CORS and backend deployment |
| Member-04 | Authentication and profiles | Registration, login/logout, session restoration, protected routes, password handling, profile editing, validation and tests |
| Member-05 | Communities and memberships | Community discovery, create/edit community, public/private membership, membership requests, member roles and management |
| Member-06 | Social feed and conversations | Posts, comments, reactions, feed pagination, content reporting entry point and notification event hooks |
| Member-07 | Events and opportunities | Event publishing/discovery, attendance registration and cancellation, opportunity listings, filters, saved items and application/interest workflow |
| Member-08 | Local directory | Business/organization profiles, service categories, listing submission, approval states, directory search and location filters |
| Member-09 | Administration and safety | Report queue, moderation actions, administrator dashboard, role-based admin access, account/content moderation and audit trail |

### Workload balance

- Member-01 owns shared foundations and integration, not every feature's implementation.
- Member-02 receives clearly bounded setup/integration tasks plus a self-contained notification interface. They do not own backend infrastructure.
- Member-03 owns the backend platform and deployment foundation. Feature owners remain responsible for their own feature models, routes and tests.
- Member-09 owns moderation and admin workflows. Notification delivery/UI is shared with Member-02 and event hooks with Member-06, so the admin workload does not become unmanageable.
- Members 04–08 each own a feature area end-to-end: frontend, backend, validation and tests.

## Delivery workflow

### Phase 0 — Setup
- Confirm Node.js/npm versions and repository access.
- Install dependencies from the repository root.
- Copy environment examples; never commit real secrets.
- Agree branch naming, commit messages, pull request templates and code review expectations.

### Phase 1 — Foundation
- Member-01 establishes shared visual language, app shell, navigation and accessibility patterns.
- Member-02 establishes the API client and frontend environment handling.
- Member-03 establishes database connection, API conventions, error handling and backend deployment configuration.
- All feature owners review the contracts before building dependent modules.

### Phase 2 — Authentication
- Member-04 builds registration, login, logout, session restoration and profiles.
- Member-03 supports the user schema, database constraints and common middleware.
- Member-01 and Member-02 verify protected route and API integration patterns.

### Phase 3 — Community management
- Member-05 builds community discovery, creation, membership and roles.
- Member-04 supplies identity/session contracts.
- Member-03 reviews indexes, common validation and API response consistency.

### Phase 4 — Feature modules in parallel
- Member-06: feed, posts, comments and reactions.
- Member-07: events, attendance, opportunities and applications.
- Member-08: business/organization directory and discovery.
- Member-02: notification centre using the agreed notification API contract.
- Each module owner supplies frontend, backend, tests and a short explanation of their implementation.

### Phase 5 — Administration and safety
- Member-09 builds report review, moderation and admin tools.
- Member-06 and Member-07 connect report and notification events from their modules.
- Member-04 and Member-05 verify role and membership permission boundaries.

### Phase 6 — Integration, testing and presentation
- Member-01 coordinates end-to-end integration; each owner fixes issues in their own workspace.
- Member-02 verifies frontend hosting and environment configuration.
- Member-03 verifies backend deployment, database connectivity and CORS.
- All members run the agreed test checklist and review one another's work.
- The team rehearses a demo in which every member can explain their own contribution.

## Shared engineering contracts

- API base path: `/api/v1`.
- Success response: `{ "success": true, "data": ..., "message": "..." }`.
- Error response: `{ "success": false, "data": null, "message": "...", "errors": [] }` where field-level errors apply.
- Feature routes are grouped by resource and registered through the shared Express app.
- Frontend features use the single shared API client; do not create separate hard-coded base URLs.
- Never commit `.env`, access tokens, database credentials, private keys or real user data.
- Validate and authorize on the server; hiding a button is not permission enforcement.
- Every feature must provide loading, empty, success and error states.
- Each feature owner writes tests for validation, permission boundaries and key success paths.

## Pull request expectations

1. Work on a branch named `feat/member-XX-short-description` or `fix/member-XX-short-description`.
2. Keep PRs focused on the member's ownership area.
3. Explain what changed, why it changed, how it was tested and any known limitations.
4. Request a review from at least one teammate who understands the integration boundary.
5. Do not merge failing or unreviewed work simply to meet a deadline.
6. Record only work personally authored or reviewed by the contributor.

## Completion standard

A module is complete only when its user flow works, its API validates and authorizes requests, its UI handles loading/empty/error states, tests pass, it is integrated with the shared app, and its owner can explain the important decisions and demonstrate it.
