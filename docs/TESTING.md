# Testing

Run the full automated checks from the repository root:

```powershell
npm install
npm run build
npm test
```

The backend suite uses Node's built-in test runner. It verifies the health endpoint, the common error response, malformed registration/login input, session protection and authentication requirements on community, post, event, opportunity and directory write routes.

These checks do not replace database-backed tests. Once MongoDB is configured, verify account creation/login, community creation and joining, post creation/reactions/comments, event capacity and cancellation, opportunity applications, and directory listing review with a test database.
