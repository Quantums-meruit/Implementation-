# MosaicLink — Classroom Demo Guide

## Before presenting

- Start MongoDB and confirm the local `MONGODB_URI` is set.
- Set `SEED_DEMO_DATA=true` in `server/.env` before starting the API if you want the sample communities, posts, events, opportunities and directory listings created automatically.
- Run `npm run dev` from the repository root.
- Confirm the API health indicator is connected.
- Register a normal member account and a separate moderator account.
- Promote the moderator with the maintainer script in `docs/DEVELOPMENT.md`.
- Use fresh accounts or a clean browser session so the flow is easy to follow.

## Suggested presentation flow

1. **Discover the product:** explain MosaicLink's purpose and the way the landing page connects communities, conversations, events, opportunities and local services.
2. **Create an account:** register, sign in and restore the session.
3. **Set up a profile:** edit the display name, short bio and location.
4. **Find or create a community:** browse communities, create a public or private community, and join an existing public community.
5. **Join the conversation:** publish a post, react to another post, add a comment and report content that needs moderator attention.
6. **Create an opportunity:** publish an event and an opportunity, then demonstrate event registration and an opportunity interest submission.
7. **Discover local services:** submit a business or organization listing and explain why it remains hidden until approved.
8. **Moderate responsibly:** sign in as a moderator, review a report, take the appropriate action and approve/reject a directory listing.
9. **Show notifications:** return to the member account and demonstrate activity notifications and read states.

## Explain the team structure

Each member should be ready to explain:

- Which numbered workspace they own.
- The main frontend component and backend route/model they contributed.
- How their module connects to the shared API client and Express app.
- One validation or permission rule they implemented.
- One test or manual verification they performed.

## Important presentation note

Sample cards are preview content, not database records. Full member workflows require a working MongoDB connection. Do not present a preview-only action as a completed database operation.
