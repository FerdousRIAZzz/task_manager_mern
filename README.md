# Task Manager — Minimal MERN CRUD App

A deliberately simple MERN (MongoDB, Express, React, Node) CRUD app: add, complete, and delete tasks. This app itself isn't the point — it exists to be **deployed**, as the base for Project A (manual VPS/AWS deployment) and Project B (Docker + CI/CD) from the RentYard application prep guide.

## Structure

```
task-manager-mern/
├── backend/          Express API + MongoDB (Mongoose)
│   ├── models/Task.js
│   ├── routes/tasks.js
│   ├── server.js
│   └── .env.example
└── frontend/          React app (Vite)
    └── src/
        ├── App.jsx
        ├── api.js
        └── components/
            ├── TaskForm.jsx
            └── TaskList.jsx
```

## How the pieces fit together

- **Task.js** defines what a task looks like in the database (title, description, completed, timestamps).
- **routes/tasks.js** defines the 4 CRUD endpoints: `GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`.
- **server.js** wires Express up, connects to MongoDB, and only starts listening once that connection succeeds (so it fails loudly if the database isn't reachable, instead of silently accepting requests it can't fulfill).
- **api.js** (frontend) is the only file that knows how to talk to the backend — every component calls through it rather than using `fetch` directly, so if the API shape ever changes, you only update it in one place.
- **App.jsx** holds the task list in React state and passes data + callback functions down to `TaskForm` and `TaskList`.

## Running it locally

You need Node.js and a MongoDB instance (either installed locally, or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster — Atlas is the easier option and is what you'll likely use in production too).

**1. Backend**
```bash
cd backend
npm install
cp .env.example .env
# edit .env — set MONGO_URI to your local or Atlas connection string
npm run dev
```
Should print `MongoDB connected` and `Server running on port 5000`. Test it: `curl http://localhost:5000/api/health`.

**2. Frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the printed local URL (usually `http://localhost:5173`). The dev server proxies `/api/*` calls to your backend on port 5000 automatically (see `vite.config.js`).

You should be able to add a task, check it off, and delete it — each action is hitting the real API and MongoDB.

## Building for production

```bash
cd frontend
npm run build
```
This creates `frontend/dist/` — the static files Nginx serves in Project A of the deployment guide. In production the backend runs via PM2 (Project A) or Docker (Project B), and Nginx handles routing `/api/*` to it and everything else to the built React files, exactly like the Vite dev proxy does locally.

## What's intentionally left out (for you to decide/add)

- No authentication (out of scope for a first deployment project — mention this as a "next step" in your project README when you write it up)
- No pagination (fine at small scale; worth mentioning as a future improvement)
- No automated tests (would be a natural addition once you get to the CI/CD project — "run tests" is normally a step in the pipeline before deploy)

## Next step

Push this to a GitHub repo, then follow **Project A** in the deployment guide (`02_project_guide.md`) to deploy it to AWS EC2. Once that's working, come back and do **Project B** (Dockerize + GitHub Actions) using the same app.
