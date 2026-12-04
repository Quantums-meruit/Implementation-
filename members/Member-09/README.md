# Member 9 — Administration, moderation and safety

**Primary ownership:** reports, moderation queue, directory approvals and role-protected administration.

## Responsibilities

- Accept member reports about posts and other supported content types.
- Provide moderator/admin-only report queues and review decisions.
- Approve or reject submitted directory listings.
- Enforce moderator/admin roles on the server, not only in the interface.
- Store the reviewer and outcome on each report.
- Coordinate activity notification hooks with feature owners.

**Main workspace:** `backend/models`, `backend/middleware`, `backend/routes`, `backend/services`, and `frontend/AdminPanel.jsx`.

## Local admin setup

After registering the account, an authorized project maintainer can grant administrator access to that account:

```powershell
npm run promote:admin -- member@example.com
```

The script reads `MONGODB_URI` from `server/.env`. Confirm that the environment points to the intended database before running it. Never add role-changing controls to the public registration or profile forms.
