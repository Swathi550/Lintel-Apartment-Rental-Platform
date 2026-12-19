# Lintel: Apartment Rental Management Platform

A full-stack MERN rental platform (React + Vite, Node/Express, MongoDB/Mongoose) with JWT auth, role-based
authorization, strict landlord ownership checks, Gemini-generated property descriptions and a hybrid
recommendation engine for tenants.

## Quick start

Requirements: Node.js 18.18+ and a MongoDB instance (local, Docker or Atlas).

```bash
npm run install:all                 # installs root, server and client dependencies
cp server/.env.example server/.env  # then edit: set JWT_SECRET, MONGODB_URI and GEMINI_API_KEY
npm run seed                        # optional: 12 properties, 2 landlords, 4 tenants, request history
npm run dev                         # API on :5000, web app on http://localhost:5173
```

Local MongoDB with Docker: `docker run -d -p 27017:27017 --name mongo mongo:7`

Production-style run (API serves the built React app): `npm run build && npm start` → http://localhost:5000

**Demo accounts** (after `npm run seed`, password `Password123`):
`meera@landlord.test`, `arjun@landlord.test`, `swathi@tenant.test`, `rohan@tenant.test`

**Gemini key:** create one at https://aistudio.google.com/apikey and put it in `server/.env` as `GEMINI_API_KEY`.
Without it, the "Write with AI" button shows a clear "not configured" message; nothing else is affected.

## Tests

```bash
cd server && MONGODB_URI=mongodb://127.0.0.1:27017/rental_test NODE_ENV=test JWT_SECRET=$(openssl rand -hex 32) npm test
```
Use a throwaway database: the integration suite **drops it**. 15 tests cover registration/login, password hashing,
role gates, ownership checks (update, delete, request decisions, cross-landlord access), duplicate requests,
NoSQL-operator injection, the Gemini call shape and parsing (against a local stand-in server), and the recommender.

## PDF requirement checklist

| Requirement | Where |
|---|---|
| User model: hashed password, email, role (Tenant/Landlord) | `server/src/models/User.js` (bcrypt, cost 12) |
| Property model: title, location, price, landlord ref | `server/src/models/Property.js` |
| Rental Request model: tenant, property, status Pending/Accepted/Rejected | `server/src/models/RentalRequest.js` |
| JWT registration & login | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Public listings `GET /api/properties` | public; supports `q, location, minPrice, maxPrice, bedrooms, propertyType, sort` |
| `POST /api/properties` (Landlord) | role middleware `requireRole('Landlord')` |
| `POST /api/requests` (Tenant) | role middleware `requireRole('Tenant')`, duplicate-safe |
| `GET /api/requests/my-properties` (Landlord) | query restricted to properties the landlord owns; optional `?status=Pending` |
| Authorization middleware for own-property access | `protect`, `requireRole`, `ownsProperty` in `server/src/middleware/auth.js` |
| React dashboard with cards, client-side search/filter by location or price | `client/src/pages/Listings.jsx` |
| "Request Rental" only visible/functional for Tenants | `PropertyCard` / `PropertyDetail`, plus enforced by the API |
| Landlord dashboard: listings and associated requests | `client/src/pages/LandlordDashboard.jsx` |
| Responsive desktop + mobile | `client/src/styles.css` (breakpoints at 960px and 720px) |
| Part 3.1 Recommendation engine (explain + working) | `server/src/services/recommender.js`, `GET /api/recommendations`, explained in `docs/AI_AND_ARCHITECTURE.md` |
| Part 3.2 AI description generation (Gemini) | `server/src/services/gemini.js`, `POST /api/ai/description`, UI in `PropertyForm.jsx` |
| Part 3.3 Conceptual architecture | `docs/AI_AND_ARCHITECTURE.md` |

Beyond the brief: property edit/delete/hide, accept/decline, tenant withdrawal, photo upload, saved tenant preferences.

## API summary

| Method & path | Access | Purpose |
|---|---|---|
| POST `/api/auth/register`, `/api/auth/login` | public | Create account / sign in, returns JWT |
| GET `/api/auth/me` | any signed-in | Current user |
| PUT `/api/auth/preferences` | Tenant | Save recommendation preferences |
| GET `/api/properties`, `/api/properties/:id` | public | Browse available properties |
| GET `/api/properties/mine` | Landlord | Own listings with request counts |
| POST `/api/properties` | Landlord | Create listing |
| PUT / DELETE `/api/properties/:id` | owning Landlord | Edit / delete (deleting also removes its requests) |
| GET `/api/properties/:id/requests` | owning Landlord | Requests for one property |
| POST `/api/requests` | Tenant | Submit request (`propertyId`, `message`, `moveInDate`) |
| GET `/api/requests/mine` | Tenant | Own requests |
| DELETE `/api/requests/:id` | owning Tenant | Withdraw a pending request |
| GET `/api/requests/my-properties` | Landlord | Requests for properties they own |
| PATCH `/api/requests/:id` | owning Landlord | Accept or reject a pending request |
| POST `/api/uploads` | Landlord | Upload up to 6 JPG/PNG/WebP images (5 MB each) |
| POST `/api/ai/description` | Landlord | Gemini-written description from keywords |
| GET `/api/recommendations` | Tenant | Personalised properties with reasons |

## Security notes

- Passwords hashed with bcrypt (cost 12); never returned by the API; password policy enforced.
- JWT (HS256, 7-day default) in the `Authorization: Bearer` header. The SPA keeps it in `localStorage`, which is simple
  but readable by any XSS; the CSP from Helmet and React's output escaping reduce that risk. Use httpOnly cookies + CSRF protection if you need to harden further.
- Every input is validated and type-coerced with Zod before reaching Mongoose, so operator objects like `?location[$ne]=x` are rejected.
- The landlord on a property comes from the token, never from the request body; role is never accepted from the client after registration.
- Rate limits on login/register and AI routes; request body capped at 100 KB; Helmet headers; CORS limited to `CLIENT_ORIGIN`.
- Login returns one generic error for unknown email and wrong password.

## Known limitations

- Seed photos are hot-linked from Unsplash. If one is unavailable the UI shows an architectural placeholder; uploaded photos are stored on local disk (`server/uploads`), so use object storage when deploying to ephemeral hosting.
- Accepting a request does not automatically mark the property unavailable; landlords use **Hide** for that.
- No email notifications, password reset or pagination (the listing set is small and filtered client-side, as the brief specifies).
