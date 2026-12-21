# Flames - Movie Watchlist & Review Management

**Flames** is a personal full-stack web application for organizing movies, managing watchlists, tracking watch history, recording personal ratings and reviews, and visualizing viewing statistics.

Built with **React + Vite + Tailwind CSS** on the frontend, **Node.js + Express** on the backend, and **atomic JSON file storage** (`backend/data/movies.json`) — with no external database, authentication, or third-party movie API dependency.

---

## Features

- **Dashboard**: Collection summary cards (Total movies, Watched, Watchlist, Average rating) and recently added titles.
- **All Movies**: Responsive poster grid with title search, filters (genre, release year, status, minimum rating), and sorting.
- **Watchlist**: Dedicated view for `PLANNED` and `WATCHING` titles with quick status progression.
- **Watched & Watch History**: Completed titles sorted by `watchedDate` with ratings and review previews.
- **Favorites**: Curated view of movies marked as favorites (`isFavorite`).
- **Movie Details**: Full metadata view, watch status workflow (`PLANNED` → `WATCHING` → `WATCHED`), completion date tracking, and personal rating (1–10) & review editor.
- **Add / Edit Movie Modal**: Reusable accessible form for creating and updating movie records with validation.
- **Statistics**: Interactive **Recharts** visualizations for genre distribution, monthly viewing activity, rating distribution, watch status breakdown, and total watch time.
- **Atomic JSON Persistence**: Serialized write queue with temporary-file write + atomic rename to prevent data corruption.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Visualization | Recharts, Lucide React |
| Backend | Node.js, Express.js, CORS |
| Storage | Local JSON file (`backend/data/movies.json`) |
| Testing | Node.js Test Runner (`node --test`) + Supertest (API), Vitest + Testing Library (UI) |

---

## Project Structure

```text
Flamez/
├── package.json              # Root scripts for install, dev, build, and tests
├── scripts/
│   └── dev.js                # Concurrent dev runner for backend & frontend
├── backend/
│   ├── data/
│   │   └── movies.json       # Persistent movie records
│   ├── src/
│   │   ├── app.js            # Express app factory & error handling
│   │   ├── server.js         # HTTP server entry point (port 5000)
│   │   ├── routes/
│   │   │   ├── movies.js     # /api/movies CRUD & filter endpoints
│   │   │   └── statistics.js # /api/statistics endpoint
│   │   ├── storage/
│   │   │   └── movieStore.js # Serialized atomic JSON file store
│   │   └── utils/
│   │       ├── statistics.js # Statistics aggregation helpers
│   │       └── validation.js # Strict field validation & sanitization
│   └── tests/
│       └── api.test.js       # Backend API & persistence test suite
└── frontend/
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js        # Dev server (port 5173) with /api proxy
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

- **Node.js** v20+ (tested on v22.22.0) and **npm**

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Start the Application (Development)

Run both the Express backend (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) together:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

### 3. Production Build

```bash
npm run build
```

---

## REST API Endpoints

| Method & Route | Purpose |
| --- | --- |
| `GET /api/health` | Health check (`{ status: "ok", app: "Flames" }`) |
| `GET /api/movies` | List movies; optional query params: `search`, `genre`, `year`, `status`, `minRating`, `rating`, `isFavorite`, `sort` |
| `GET /api/movies/:id` | Retrieve a single movie by ID (`404` if missing) |
| `POST /api/movies` | Create a new movie record (`201`, validates required fields, status, rating, URLs) |
| `PUT /api/movies/:id` | Update movie details, status, rating, review, or favorite status |
| `DELETE /api/movies/:id` | Delete a movie record |
| `GET /api/statistics` | Return collection counts, average rating, total watch time, and chart datasets |

---

## Running Tests

Run the full automated test suite (backend API/persistence tests + frontend UI tests):

```bash
npm test
```

Or run individually:

```bash
npm run test:backend
npm run test:frontend
```
