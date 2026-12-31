# Abhi-Portfolio

Personal portfolio for **Prince Abisekh (Abhi)** — Cybersecurity Specialist · Quantum Computing
Researcher · Full Stack Developer · 3D Digital Artist.

The repo has three parts that work together:

| Folder | What it is |
|---|---|
| `/` (root) | The static marketing site: `index.html`, `blogs.html`, `arts.html` plus `css/`, `js/` and `assets/`. |
| `frontend/` | The 3D agent world — a React + Three.js (React Three Fiber) app served separately. |
| `backend/` | The AI agent API — an Express + MongoDB service that powers the chat inside the 3D world. |

---

## Folder structure

```
Abhi-Portfolio/
├── index.html            Home / About / Skills / Projects / Papers / Contact (one page)
├── blogs.html            Blog list + reading window
├── arts.html             Digital art gallery
├── My arts.html          Tiny redirect to arts.html so old links keep working
├── cv.pdf                Downloadable CV
├── css/
│   ├── styles.css        Shared styling for every page
│   ├── blogs.css         Blog-page-only styling
│   └── arts.css          Arts-page-only styling
├── js/
│   ├── home.js           index.html behaviour
│   ├── portrait.js       Gold-dust portrait canvas on index.html
│   ├── agent-widget.js   The robot FAB toggle, shared by index.html and blogs.html
│   ├── blogs.js          Blog search / filter / reading window
│   └── arts.js           Art lightbox, download and tilt
├── assets/images/
│   ├── brand/logo.webp
│   ├── arts/             art1.webp art2.webp art3.webp art4.webp (plus original .jpeg/.jpg for full-quality downloads)
│   ├── bot/              head.webp torso.webp arm.webp
│   ├── portrait/view-front.webp
│   └── artbg.webp
├── frontend/             The 3D agent app (Vite)
└── backend/              The AI agent API (Express + MongoDB)
```

---

## Running the static site

Any static file server works. For example:

```bash
npx http-server . -p 8080 -c-1
```

Then open <http://localhost:8080>.

> The all-in-one `npm start` at the repo root starts the static site, the 3D app and the backend
> together. Do not serve the repository root publicly as-is — it would expose `backend/.env`.

---

## Running the 3D agent app (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Serves at <http://localhost:5173>. The character is loaded from the `.glb` files in
`frontend/public/models/` — `Astronaut.glb` (body) plus `Idle.glb`, `Walking.glb`, `Running.glb`
and `WalkingBack.glb` (animations). `CharacterController.jsx` references these paths.

Production build:

```bash
npm run build
```

---

## Running the backend (`backend/`)

The AI agent API. Chat answers come from **Llama 3 running locally through Ollama**;
when Ollama is not reachable it falls back to the built-in keyword answers in
`services/aiService.js`, so the chat always replies.

```bash
cd backend
npm install
cp .env.example .env      # then fill in your own values
npm start
```

See [backend/.env.example](./backend/.env.example) for the environment variables:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string (local or Atlas). |
| `LLAMA_BASE_URL` | Base URL of your Ollama server, e.g. `http://localhost:11434`. |
| `PORT` | Port the API listens on (default `5000`). |
| `ALLOWED_ORIGIN` | The one site origin allowed to call the API. |

To run Llama 3 locally:

```bash
ollama pull llama3
ollama serve
```

Endpoints:

- `POST /api/chat` — send a message, get the agent's reply.
- `POST /api/feedback` — rate a reply.
- `GET /health` — health check.

---

## Adding a new artwork

1. Drop the image into `assets/images/arts/` (e.g. `art5.jpeg`).
2. Add a `.collage-card` block in `arts.html` next to the existing ones, pointing `<img src>` at the
   new file and giving the "View Full ↗" button the next `data-index`.
3. Add a matching entry to the `ARTWORKS` array at the top of `js/arts.js` (src, title, desc, number).

---

## Adding a new blog post

1. In `blogs.html`, copy an existing `.blog-card` block inside `#blogContainer`.
2. Update the card's `id` (e.g. `blog-9`), `data-category`, the meta, title, excerpt, and the hidden
   `.blog-full-content` div's `id` (e.g. `blog-9-content`) with the article body.
3. Add a matching entry to the `BLOG_DATA` object in `js/blogs.js` (category, cls, date, read, title,
   and `body` read from the hidden `blog-9-content` div).

---

## Tech notes

- The AI chat is **Llama 3 via Ollama**, with a built-in keyword fallback in `backend/services/aiService.js`
  (no external AI keys required).
- Chats and feedback are stored in MongoDB.
