# Flames - Movie Watchlist & Review Management

**Flames** is a personal full-stack web application for organizing movies, managing watchlists, tracking watch history, recording personal ratings and reviews, and visualizing viewing statistics.

Built with **React + Vite + Tailwind CSS** on the frontend, **Node.js + Express** on the backend, and **atomic JSON file storage** (`backend/data/movies.json`) - with no external database, authentication, or third-party movie API dependency.

---

## Features

- **Dashboard**: Summary cards (total movies, watched count, watchlist count, average rating) and recently added movies.
- **All Movies**: Responsive poster grid with title search, filters (genre, release year, status, minimum rating), and sorting.
- **Watchlist**: `PLANNED` and `WATCHING` movies with quick status updates (`Start watching` → `Mark watched`).
- **Watched & Watch History**: Completed titles sorted by `watchedDate` with ratings and review snippets.
- **Favorites**: Dedicated view for movies marked as favorites (`isFavorite`).
- **Movie Details**: Full metadata, status switcher, completion date picker, and personal rating (`1–10`) & review editor.
- **Add / Edit Movie**: Reusable accessible modal with client- and server-side validation.
- **Statistics**: Interactive **Recharts** charts for genre distribution, monthly viewing activity, rating distribution, status breakdown, and total watch time.
- **Atomic JSON Storage**: Serialized write queue using temp-file writes and atomic rename to prevent file corruption.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Visualization | Recharts, Lucide React |
| Backend | Node.js, Express.js, CORS |
| Storage | Local JSON file (`backend/data/movies.json`) |
| Testing | Node.js Test Runner (`node --test`) + Supertest, Vitest + Testing Library |

---

## Project Structure

```text
.
├── package.json              # Root scripts for install, dev, build, and tests
├── scripts/
│   └── dev.js                # Runs backend and frontend dev servers together
├── backend/
│   ├── data/
│   │   └── movies.json       # Persistent movie records (6 sample titles)
│   ├── src/
│   │   ├── app.js            # Express app setup and error handling
│   │   ├── server.js         # Backend server entry point (port 5000)
│   │   ├── routes/           # /api/movies and /api/statistics routes
│   │   ├── storage/          # Serialized atomic JSON file store
│   │   └── utils/            # Validation and statistics helpers
│   └── tests/
│       └── api.test.js       # API, validation, and persistence tests
└── frontend/
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js        # Vite dev server (port 5173) with /api proxy
    ├── public/
    │   ├── favicon.svg       # Flames browser tab icon
    │   └── posters/          # Local movie poster artwork
    └── src/
        ├── api/moviesApi.js
        ├── components/
        ├── constants/
        ├── pages/
        ├── tests/
        ├── App.jsx
        └── main.jsx
```

---

## Setup & Running Locally

### Prerequisites

- **Node.js** v20+ (verified on v22.22.0) and **npm**

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Start the App

Run both the Express backend (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) together:

```bash
npm run dev
```

Or start them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

### 3. Build for Production

```bash
npm run build
```

Builds the static frontend bundle into `frontend/dist/`.

---

## REST API

| Method & Route | Purpose |
| --- | --- |
| `GET /api/health` | Health check (`{ status: "ok", app: "Flames" }`) |
| `GET /api/movies` | List movies (`search`, `genre`, `year`, `status`, `minRating`, `rating`, `isFavorite`, `sort`) |
| `GET /api/movies/:id` | Retrieve a single movie (`404` if not found) |
| `POST /api/movies` | Create a movie (`201`; validates title, year, genre, status, rating, URLs) |
| `PUT /api/movies/:id` | Update movie details, status, rating, review, or favorite flag |
| `DELETE /api/movies/:id` | Delete a movie |
| `GET /api/statistics` | Return collection metrics, watch time, and chart datasets |

---

## Tests

Run all automated backend and frontend tests:

```bash
npm test
```

Or run each suite individually:

```bash
npm run test:backend
npm run test:frontend
```

