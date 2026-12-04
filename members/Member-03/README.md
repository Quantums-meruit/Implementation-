# Member 3 — Database and backend platform

**Primary ownership:** database architecture, API conventions, backend environment, and backend deployment.

**Tasks:** configure MongoDB/Mongoose, connection lifecycle, shared response shape, centralized error handling, core indexes, seed strategy, backend environment validation, CORS, API documentation, and health checks.

**Coordination:** authentication and feature owners define their data needs before schemas are finalized.
## Demo data

The optional `backend/seedDemoData.js` script creates clearly labelled sample communities, posts, events, opportunities and approved directory entries when `SEED_DEMO_DATA=true`. It is idempotent and uses a non-login demo account so the public product screens have content for a classroom walkthrough.

Keep the flag disabled by default and do not use sample records as real community data.
