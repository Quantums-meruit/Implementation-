# Feature integration contracts

The feature modules are owned in the matching `members/Member-XX` workspace. The Express app is the composition point: module owners export routers and the app mounts them under the versioned API prefix.

## Current route groups

| Prefix | Owner | Responsibility |
|---|---|---|
| `/api/v1/auth` | Member 4 | Registration, login, logout and session restoration |
| `/api/v1/communities` | Member 5 | Public community discovery, creation, membership and join requests |
| `/api/v1/posts` | Member 6 | Public feed, post creation, comments and reactions |
| `/api/v1/events` | Member 7 | Event discovery, publishing, registration and cancellation |
| `/api/v1/opportunities` | Member 7 | Opportunity discovery, publishing and applications |

## Response envelope

Successful requests return:

```json
{
  "success": true,
  "data": {},
  "message": "Request completed."
}
```

Failed requests return:

```json
{
  "success": false,
  "data": null,
  "message": "Request could not be completed."
}
```

## Integration rules

- The frontend imports the shared API client from Member 2.
- Feature routes are mounted once in `server/src/app.js`.
- Feature code must not create a second Express app or a second database connection.
- Authentication uses the HTTP-only `mosaic_session` cookie; clients must send credentials.
- Protected endpoints use the shared authentication middleware from Member 4.
- A feature owner must validate identifiers and request bodies before querying or writing data.
- Community-scoped actions must verify active membership on the server.
- Events must enforce capacity on the server; frontend button state is not a substitute.
- Keep feature-specific tests in the server test suite or in the owning member workspace.

## Current status

Authentication, community discovery/membership, the social feed, events and opportunities have initial API routes. The landing experience currently uses demonstration cards when the database is unavailable. Full database-backed user journeys still require a configured MongoDB instance and end-to-end verification.
