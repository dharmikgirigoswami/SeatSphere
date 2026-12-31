# SeatSphere

A full-stack movie ticket booking web application inspired by `seats.movie`, built with **React**, **Vite**, **Tailwind CSS**, and an **Express.js** backend proxy for the **TMDB API**.

## Features

- **Live Movie Catalog (TMDB via Express Backend)**: Trending, Popular, Now Playing, Upcoming, Top Rated, live search, cast & crew, YouTube trailers, and movie recommendations.
- **Live Cinema Discovery (OpenStreetMap Overpass API)**: Real local theatres and distances by city.
- **Interactive Booking Flow**: Date/time/format filtering, 2D interactive seat selection (`Regular`, `Premium`, `Recliner`, `Available`, `Selected`, `Booked`, `Locked`), and checkout summary.
- **Authentication & Profile**: Login, Signup, Forgot Password, User Profile, Booking History, and Dark/Light mode in Account Settings.
- **Admin Dashboard**: Role-restricted console for managing movies, theatres, screen seat layouts, showtimes, bookings, and users.

## Project Structure

```text
SeatSphere/
├── frontend/
│   ├── public/                 # Static assets & logo
│   ├── src/
│   │   ├── assets/             # Local images & icons
│   │   ├── components/         # Reusable UI, Navbar, SeatMap2D, Skeletons
│   │   ├── context/            # AuthContext, AppDataContext, ThemeContext
│   │   ├── data/               # Seat layout builders & fallback theatre data
│   │   ├── hooks/              # Custom React hooks
│   │   ├── layouts/            # MainLayout & shared page shells
│   │   ├── pages/              # Home, AllMovies, MovieDetails, TheatreShowtimes, SeatSelection, Checkout, Auth, Profile, Admin
│   │   ├── services/           # Frontend API client (calls /api/movies/*) & OSM theatre service
│   │   ├── styles/             # Global Tailwind & custom CSS
│   │   ├── utils/              # Frontend helper utilities
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example            # Safe frontend environment template
│   ├── components.json         # shadcn / React Bits registry config
│   ├── index.html
│   ├── jsconfig.json
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js          # Vite config with /api proxy to backend
│
├── backend/
│   ├── src/
│   │   ├── config/             # Env validation, cache & TMDB configuration
│   │   ├── controllers/        # Request validation & error handling
│   │   ├── middleware/         # Express middleware (auth, error, rate-limit)
│   │   ├── models/             # Database models / schemas
│   │   ├── routes/             # /api/movies/* Express routes
│   │   ├── services/           # Upstream TMDB API client & normalizer
│   │   ├── utils/              # Backend helper utilities
│   │   ├── validators/         # Request payload validators
│   │   └── server.js           # Express app with Helmet, CORS & rate limiting
│   ├── .env.example            # Safe backend environment template
│   ├── package-lock.json
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Add your TMDB credentials to `backend/.env` (never commit `.env`):
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
TMDB_API_KEY=your_tmdb_api_key_here
```
Start the backend:
```bash
npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
