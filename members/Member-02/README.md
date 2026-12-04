# Member 2 — Developer experience and frontend integration

**Primary ownership:** frontend environment setup, shared API client, setup guidance, frontend deployment and notification-centre interface.

## Tasks

- Keep the frontend environment example safe and limited to variable names/placeholders.
- Maintain the shared Axios client and configurable API base URL.
- Document Windows/PowerShell installation and run steps.
- Configure and verify frontend hosting once the API deployment is available.
- Build the notification centre UI using Member 9's notification API contract.
- Verify API connectivity, credentialed requests and helpful loading/error states.

## Current files

- `frontend/api.js` — shared HTTP client.
- `frontend/NotificationCenter.jsx` — signed-in notification panel and read-state actions.
- `../../client/.env.example` — frontend environment placeholder.
- `../../docs/DEVELOPMENT.md` — local setup and run guide.

Do not commit real secrets or deployment credentials.
