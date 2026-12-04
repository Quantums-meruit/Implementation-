# Feature integration contracts

Feature code lives in its numbered `members/Member-XX` workspace. The Express app is the composition point: each module exports a router mounted under the versioned API prefix.

## API route groups

| Prefix | Owner | Responsibility |
|---|---|---|
| `/api/v1/auth` | Member 4 | Registration, login, logout and session restoration |
| `/api/v1/communities` | Member 5 | Discovery, community creation and membership |
| `/api/v1/posts` | Member 6 | Feed, post creation, comments and reactions |
| `/api/v1/events` | Member 7 | Event discovery, publishing, registration and cancellation |
| `/api/v1/opportunities` | Member 7 | Opportunity discovery, publishing and applications |
| `/api/v1/businesses` | Member 8 | Directory search and listing submissions |
| `/api/v1/notifications` | Member 9 API / Member 2 UI | Personal notifications and read state |
| `/api/v1/reports` | Member 9 | Report submission, moderator queue and review decisions |

## Response envelope

Successful requests return:

```json
{ "success": true, "data": {}, "message": "Request completed." }
```

Failed requests return:

```json
{ "success": false, "data": null, "message": "Request could not be completed." }
```

## Integration rules

- The frontend imports the shared API client from Member 2.
- Feature routes are mounted once in `server/src/app.js`.
- Feature code must not create a second Express app or database connection.
- Authentication uses the HTTP-only `mosaic_session` cookie; the client sends credentials.
- Protected endpoints use Member 4's authentication middleware.
- Admin and moderator routes additionally check the user's role on the server.
- Feature owners validate identifiers and request bodies before database writes.
- Community-scoped actions verify active membership on the server.
- Event capacity is enforced in the database update, not by frontend state.
- Activity notification writes must not cause the main feature action to fail.
- Keep feature-specific tests in the server test suite or owning member workspace.

## Current status

The API has initial database-backed routes for authentication, communities, posts, events, opportunities, business listings, notifications and reports. The frontend composes the landing experience, communities, feed, event/opportunity discovery, directory, notification centre and role-protected moderation panel. Preview content is used when the API/database is unavailable; full end-to-end flows still need testing against a configured MongoDB database.
