# Testing

Run the full automated checks from the repository root:

```powershell
npm install
npm run build
npm test
```

The backend suite uses Node's built-in test runner. It verifies the health endpoint, common error handling, malformed registration/login input, session protection and authentication requirements on community, post, event, opportunity, directory, notification and report routes.

The CI workflow also runs Node syntax checks over backend JavaScript files in the member workspaces.

These automated checks do not replace database-backed tests. Once MongoDB is configured, verify:

- Account creation, login, logout and session restoration.
- Community creation, public joining and private membership requests.
- Post publishing, comments, reactions and report submission.
- Event creation, registration limits, duplicate registration and cancellation.
- Opportunity publishing and application submission.
- Business listing submission and moderation approval.
- Notification creation, unread counts and read state.
- Moderator/admin access restrictions and report review outcomes.

Use a test database and test accounts. Do not use production data during verification.
