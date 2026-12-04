# Local development

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Setup (Windows PowerShell)

From the repository root:

```powershell
npm install
Copy-Item .\client\.env.example .\client\.env
Copy-Item .\server\.env.example .\server\.env
```

Open `server/.env` and set `MONGODB_URI` and a long, private `JWT_SECRET`. For a classroom walkthrough, set `SEED_DEMO_DATA=true` to add sample content; leave it `false` for a clean database. Keep both local environment files out of Git.

## Run the application

Start both workspaces from the root:

```powershell
npm run dev
```

Or start each side in a separate terminal:

```powershell
npm run dev:server
npm run dev:client
```

Open the Vite URL printed in the client terminal (normally `http://localhost:5173`). The API health endpoint is `http://localhost:5000/api/v1/health`.

## Verify changes

```powershell
npm run build
npm test
```

The backend tests use Node's built-in test runner and do not require a live MongoDB database. Full registration/login and data workflows do require a working database connection.

## Environment variables

### Client

- `VITE_API_URL`: API base URL, normally `http://localhost:5000/api/v1`.

### Server

- `PORT`: API port (defaults to `5000`).
- `CLIENT_URL`: allowed frontend origin (defaults to `http://localhost:5173`).
- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: private signing secret for session cookies.
- `NODE_ENV`: use `production` for deployed environments.

Never commit real credentials, access tokens, private keys or populated `.env` files.

## Deployment configuration

- The frontend includes `client/vercel.json` for client-side route fallback. In Vercel, set the project root to `client` and set `VITE_API_URL` to `/api/v1`. The Vercel rewrite proxies `/api/*` to the Render API so the browser can keep the session cookie on the frontend origin. If the Render service hostname changes, update the API rewrite destination in `client/vercel.json`.
- The backend includes a root-level `render.yaml` blueprint. Deploy from the repository root so the server can also access the shared `members/` modules. Set `MONGODB_URI` and `CLIENT_URL` in the service environment; `CLIENT_URL` must be the deployed Vercel frontend origin. Use the generated `JWT_SECRET` and keep it private.
- After both services are deployed, update `CLIENT_URL` to the exact frontend origin and `VITE_API_URL` to the exact backend API origin. Redeploy the frontend after changing its environment variable.
- Verify `/api/v1/health`, registration/login cookies, CORS and a private/incognito browser session before adding a Live Demo URL to any submission.

## Administrator access for the demo

Register the account that will act as the moderator, then use the maintainer-only script from the repository root:

```powershell
npm run promote:admin -- member@example.com
```

The script uses the database URI in `server/.env`. Check that it points to the intended database before running it. Do not expose this script as a public API route.
