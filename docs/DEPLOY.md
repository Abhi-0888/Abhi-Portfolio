# Deployment guide

The portfolio ships as **three independently hosted pieces**:

| Piece | Folder | Suggested free host | Result |
|---|---|---|---|
| Static marketing site | `/` (root) | **Cloudflare Pages** | `index.html`, `blogs.html`, `arts.html`, `cv.pdf` |
| 3D agent world | `frontend/` | **Cloudflare Pages** (or Netlify/Vercel) | the React + Three.js app |
| AI agent API | `backend/` | **Render** (Web Service) | `POST /api/chat`, `POST /api/feedback`, `GET /health` |
| Database | — | **MongoDB Atlas** (M0 free tier) | chat history + feedback |

Do the steps in order — the static site and the 3D app both need the API URL, and the API needs
the database URL and the site origin.

---

## 1. MongoDB Atlas (database)

1. Create a free **M0** cluster.
2. **Database Access** → add a user (username + password).
3. **Network Access** → add `0.0.0.0/0` (allow from anywhere). Render does not publish fixed
   outbound IPs on the free tier, so this is the simplest working option.
4. **Connect → Drivers** → copy the connection string, e.g.
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority`.
   Keep this for step 2.

---

## 2. Backend API (Render)

1. **New → Web Service**, connect this repository.
2. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
3. **Environment → Add Environment Variable:**

   | Key | Value |
   |---|---|
   | `MONGODB_URI` | the Atlas string from step 1 |
   | `ALLOWED_ORIGIN` | the static-site origin, e.g. `https://abhi-portfolio.pages.dev` (comma-separate if you also host the 3D app on another origin, e.g. `https://abhi-portfolio-3d.pages.dev`) |
   | `LLAMA_BASE_URL` | leave unset (see note below) |

   `PORT` is injected by Render automatically — do not set it.
4. Deploy, then check `https://<your-service>.onrender.com/health` returns `{"status":"OK"}`.

> **AI on the server:** the API answers with **Llama 3 through a local Ollama server**
> (`LLAMA_BASE_URL`). A free Render instance cannot run Ollama, so `LLAMA_BASE_URL` stays unset
> and the API uses the built-in keyword fallback in `backend/services/aiService.js`. The chat
> always replies; replies are just template-based instead of model-generated. To get real Llama 3
> answers in production, point `LLAMA_BASE_URL` at any reachable Ollama/HTTP host.

---

## 3. Static site (Cloudflare Pages)

1. **Create a project → Pages → Connect to Git**, pick this repository.
2. Build settings:
   - **Framework preset:** None
   - **Build command:** `npm run build:site`
   - **Build output directory:** `dist`
3. Deploy. `scripts/build-site.js` copies **only** the public files
   (`index.html`, `blogs.html`, `arts.html`, `My arts.html`, `cv.pdf`, `css/`, `js/`, `assets/`)
   into `dist/`, so `backend/.env` and other server-side files are never published.

---

## 4. 3D agent world (Cloudflare Pages — second project)

1. **Create a project → Pages**, same repository, **second project**.
2. Build settings:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. **Environment variable:** `VITE_API_URL` = the Render URL from step 2,
   e.g. `https://abhi-agent-api.onrender.com` (no trailing slash, no `/api`).
   When unset the app calls a relative `/api` (dev proxy only), so this must be set for production.

---

## 5. Wire the pieces together

1. **API CORS:** set `ALLOWED_ORIGIN` on Render to the exact origin(s) from steps 3–4. Requests from
   other origins are rejected.
2. **Launch links in the static site:** `index.html` and `blogs.html` currently point their
   “launch the agent” buttons at `http://localhost:5173`.
   **Replace both with the step-4 URL** once the 3D app is live:

   - `index.html` — the `<a href="http://localhost:5173" ... class="agent-launch-btn">` element
   - `blogs.html` — the same `agent-launch-btn` anchor

   Search the repo for `localhost:5173` to find every remaining spot.

---

## Environment variables reference

**Backend (`backend/.env`, template in `backend/.env.example`):**

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string (Atlas or local). |
| `LLAMA_BASE_URL` | Base URL of an Ollama server. Unset → keyword fallback. |
| `PORT` | API port. Local default `5000`; set by the host in production. |
| `ALLOWED_ORIGIN` | Comma-separated list of site origins allowed to call the API. Unset → all origins allowed (local dev only). |

**Frontend (`frontend/.env`):**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Public URL of the backend API. Unset → relative `/api` (dev only). |

Never commit a real `.env` — only the `.env.example` template is tracked.

---

## Known security advisories (deferred)

`npm audit` still reports issues that can only be cleared by **major, breaking** upgrades. They are
intentionally deferred to keep the site behaving exactly as it does today:

| Where | Packages | Severity | Fix (breaking) |
|---|---|---|---|
| `backend/` | `mongodb` driver pulled in by `mongoose@7` | 2 critical | `mongoose@9` |
| `frontend/` | `vite`, `esbuild`, `glob`, `minimatch` (build-time dev deps only) | 1 critical, 3 moderate | `vite@8` |

The frontend items are **development/build tooling** and are not shipped to visitors. Revisit these
as a separate, tested upgrade task after launch.

---

## Post-deploy checklist

- [ ] `GET /health` on the API returns `{"status":"OK"}`.
- [ ] A chat message in the 3D app gets a reply.
- [ ] The static site loads with no Content-Security-Policy errors in the browser console
      (fonts, Typed.js and images all render).
- [ ] `https://<site>/backend/.env` returns **404** (server-side files are not published).
- [ ] `ALLOWED_ORIGIN` matches the deployed site/app origins.
- [ ] The two `localhost:5173` launch links in `index.html` and `blogs.html` are updated.
