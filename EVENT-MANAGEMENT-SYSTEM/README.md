# EventHub — Event & Hospitality Management

EventHub is a luxury-inspired event and hospitality demo built with React, Express, and MongoDB. It supports event experiences, venues, dining reservations, bookings, staff operations, and admin tools.

## Requirements

- Node.js 18 or newer
- MongoDB local service or MongoDB Atlas
- VS Code or another editor

## Configure the backend

Create `backend/.env` from `backend/.env.example` if it does not already exist. Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. The `.env` file is ignored by Git.

Generate a fresh JWT secret using Node.js:

```powershell
node -p "require('node:crypto').randomBytes(64).toString('hex')"
```

Run these commands from the `backend` folder to install and seed the demo records:

```powershell
npm install
npm run seed
```

The seed script is safe to rerun. It creates three sample locations, fifteen spaces, sixty event experiences across six categories, sample staff, vendors, offers, and reviews.

## Start EventHub

Start MongoDB first. Then open two terminals.

Backend terminal:

```powershell
cd backend
npm run dev
```

Frontend terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL, usually `https://event-booking-system-seven-red.vercel.app`. Guests can browse the public catalogue and create demo bookings. Admin sign-in is at `/login`, using the credentials in `backend/.env`.

## Included features

- Public luxury-inspired landing page, animated logo, and local event artwork
- Six event categories: weddings, receptions, birthdays, business, dining, and celebrity-style events
- 60 seeded event experiences, three demo branches, and fifteen halls/dining spaces
- Guest event and dining reservations with venue/time conflict and capacity checks
- Demo coupon validation, simulated checkout, booking reference, and QR pass
- Admin JWT sign-in and protected admin routes
- Booking status management and printable booking passes
- Employee directory with generated or seeded employee IDs, shift assignment, conflict checks, and check-in/out
- Vendor/catering directory, discount management, and review moderation
- Email and WhatsApp message previews with a saved activity log; no messages are sent
- Admin TODO board and browser-saved workspace preferences
- Responsive layouts and reduced-motion support

## API overview

- `GET /api/` and `GET /api/health` — API status
- `GET /api/catalog` — public events, venues, branches, and approved reviews
- `POST /api/bookings` — public booking request
- `GET /api/bookings/:reference` — booking pass details
- `POST /api/bookings/:reference/demo-payment` — simulated payment, no real charge
- `POST /api/catalog/reviews` — submit a review for moderation
- `POST /api/auth/login`, `GET /api/auth/me` — admin sign-in and session
- Authenticated `/api/events`, `/api/participants`, `/api/registrations`, `/api/tasks`
- Authenticated `/api/admin/{branches,venues,event-catalog,employees,assignments,vendors,discounts,reviews,notifications}`

## Demo limits

Checkout only changes the demo booking status; it does not charge money. Email and WhatsApp pages save previews but do not deliver messages. Celebrity listings are fictional package concepts, not announcements of real talent. Use verified and authorized information before publishing actual talent or public events.

Before public deployment, add login rate limiting, secure customer accounts, HTTPS, persistent payment/email providers, privacy controls, backups, and operational monitoring.
