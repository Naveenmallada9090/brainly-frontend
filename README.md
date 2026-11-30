# Brainly — Your Second Brain

A full-stack "second brain" for saving videos, tweets, documents, links and tags in one place. Add anything with a URL, pin what matters, search instantly, and share your whole collection with a single public link.

Built as a portfolio project with React, TypeScript, Express and MongoDB.

> **Live demo:** https://brainly-frontend-nu-five.vercel.app
> **API:** https://brainly-api-v2v0.onrender.com
> **Example shared brain:** https://brainly-frontend-nu-five.vercel.app/share/c4g87gscbb
>
> Sign in with **`demo` / `demo1234`** (created by the backend seed script). The API is on Render's free tier, so the first request can take ~30 seconds to wake up.

## Screenshots

### Dashboard

![Brainly dashboard](docs/dashboard.png)

### Public share link

![Public shared brain](docs/shared-brain.png)

### Sign in

![Brainly sign in](docs/signin.png)

## Features

- **Auth** — sign up / sign in with JWT sessions (7-day expiry, bcrypt-hashed passwords).
- **Five content types** — YouTube (embedded player), Twitter/X (live embeds), documents, links and tags.
- **Pin notes** — pinned notes float to the top and persist to the database.
- **Edit & delete** — inline modal editing with optimistic UI and confirmation on delete.
- **Search & filters** — full-text search plus sidebar filters with per-type counts.
- **Public sharing** — generate a link like `/share/<hash>` that renders a read-only brain for anyone, no account needed.
- **Polished UX** — responsive sidebar, loading skeletons, empty states, toast notifications, keyboard-friendly forms.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, lucide-react |
| Backend | Node.js, Express 5, TypeScript, JWT, bcryptjs |
| Database | MongoDB (Mongoose) |
| Deploy | Vercel (frontend) + Render (API) + MongoDB Atlas |

## Architecture

```mermaid
flowchart LR
    A[React SPA<br/>Vercel] -->|axios + JWT| B[Express API<br/>Render]
    B -->|Mongoose| C[(MongoDB Atlas)]
    A -->|/share/:hash| B
```

Auth flow: sign-in returns a signed JWT, the axios client attaches it to every request, and the API verifies ownership on each content route. Share links are public and only expose the selected user's notes.

## Getting started

### 1. Backend

```bash
cd ../brainly            # API repository
cp .env.example .env     # set MONGODB_URI and JWT_PASSWORD
npm install
npm run dev              # builds + starts on http://localhost:3000
npm run seed             # optional: creates the demo account + sample notes
```

### 2. Frontend

```bash
npm install
cp .env.example .env     # VITE_BACKEND_URL=http://localhost:3000
npm run dev              # http://localhost:5173
```

Sign in with `demo` / `demo1234` after running the seed script.

## API overview

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/signup` | — | Create account |
| `POST` | `/api/v1/signin` | — | Get JWT + username |
| `GET` | `/api/v1/content` | ✅ | List the user's notes |
| `POST` | `/api/v1/content` | ✅ | Add a note |
| `PATCH` | `/api/v1/content/:id` | ✅ | Edit or pin a note |
| `DELETE` | `/api/v1/content` | ✅ | Delete a note |
| `GET` | `/api/v1/brain/share` | ✅ | Sharing status |
| `POST` | `/api/v1/brain/share` | ✅ | Enable / disable sharing |
| `GET` | `/api/v1/brain/:hash` | — | Public read-only brain |
| `GET` | `/api/v1/health` | — | Health check |

## Deployment

### API → Render

1. Push the backend repo to GitHub.
2. In Render: **New → Blueprint**, pick the repo (uses [`render.yaml`](../brainly/render.yaml)), or create a Web Service manually:
   - Build: `npm install && npm run build`
   - Start: `npm start`
   - Health check: `/api/v1/health`
3. Set `MONGODB_URI` and `JWT_PASSWORD` (Render can generate the latter).
4. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` so Render can connect.
5. Seed the demo data once from your machine: `npm run seed`.

### Frontend → Vercel

1. Import the repository in Vercel. Framework preset: **Vite**.
2. Add environment variable `VITE_BACKEND_URL=https://<your-render-service>.onrender.com`.
3. Deploy — `vercel.json` already rewrites all routes to `index.html` so `/share/:hash` works on refresh.

> Render's free tier sleeps after inactivity, so the first request may take ~30s.

## Project structure

```
src/
├── components/     # Card, modals, sidebar, toasts, auth shell
├── context/        # Auth context (token + username)
├── hooks/          # useContent — fetching, polling, optimistic updates
├── icons/          # SVG brand/content icons
├── lib/            # axios client, types
└── pages/          # Signin, Signup, Dashboard, SharedBrain, NotFound
```

## Roadmap

- Real tag model with many-to-many tagging
- Drag-and-drop reordering
- Export / import a brain as JSON
- Dark mode

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
