# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Movie-goers in Indian cities (starting with Surat) looking for fast showtimes, clear cinema availability, and quick seat selection.
- **Secondary:** Cinema administrators managing movies, theatres, screen seat layouts, showtimes, bookings, and users via the Admin Console (`/admin`).

## Product Purpose

SeatSphere is a full-stack online movie ticket booking platform that lets users discover movies currently showing or upcoming, filter by city, language, genre, format, and time of day, pick seats on an interactive seat map, and receive digital booking confirmations.

## Positioning

Combines live TMDB movie discovery with interactive 2D/3D seat selection, real-time seat locking, and instant digital tickets in a focused, minimal booking flow.

## Operating Context

- Desktop and mobile web browsers (`http://localhost:5173` in development, backed by an Express API on port `5000`).
- City-first discovery (`Surat`, `Mumbai`, `Ahmedabad`, `Bengaluru`, `Delhi NCR`, `Pune`, `Hyderabad`, `Chennai`) with support for Indian multiplex formats (`2D`, `3D`, `IMAX`, `4DX`).

## Capabilities and Constraints

- **Confirmed capabilities:** Live TMDB movie catalog (`trending`, `popular`, `now-playing`, `upcoming`, `top-rated`, `discover`, `search`, `details`, `credits`, `videos`, `similar`, `recommendations`) proxied through an Express backend with `node-cache`; OpenStreetMap Overpass theatre lookup; 2D interactive seat selection (`Regular`, `Premium`, `Recliner`); checkout summary; user profile with Dark/Light mode; and admin CRUD console.
- **Security constraints:** All API keys and backend secrets (such as `TMDB_API_KEY`) must remain exclusively in `backend/.env`, excluded from Git and never exposed in frontend code, logs, or API responses.
- **Pending backend phases:** PostgreSQL + Prisma database persistence, `httpOnly` JWT authentication & Google OAuth, atomic 5-minute seat locking, Razorpay payment verification, and 3D seat map view.

## Brand Commitments

- **Product name:** SeatSphere
- **Brand asset:** `public/logo.jpg` (3D cinema-seat sphere emblem)
- **Visual flexibility:** Future visual rebranding is allowed as long as the core booking flow, seat-locking integrity, and backend API security remain intact.

## Evidence on Hand

- Live TMDB API integration via `backend/src/services/tmdbService.js`
- Real local cinema locations via OpenStreetMap Overpass API (`src/services/liveDataService.js`)
- Local brand logo (`public/logo.jpg`) and generated movie poster assets (`public/posters/poster-2.jpg` through `poster-5.jpg`)

## Product Principles

1. **Speed to seat:** Minimize steps from movie discovery to seat selection and checkout.
2. **Backend-enforced security:** Keep credentials, auth validation, seat locks, and payment verification strictly on the server.
3. **Real data over placeholders:** Surface live movie metadata and honest system/availability states rather than faking backend confirmation.
4. **Accessible across devices:** Support responsive layouts, keyboard navigation, and both Dark and Light themes.
