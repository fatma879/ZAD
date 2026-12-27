# ZAD Travel Agency — MERN starter
Premium travel booking platform scaffold using MongoDB, Express, React (Vite), Node, JWT auth, Cloudinary image uploads.

## Requirements
- Node.js 20+
- MongoDB local or Atlas
- Cloudinary account (for admin photo uploads)

## Setup
1. Extract the ZIP and open the `ZAD` folder in VS Code.
2. Backend:
   ```bash
   cd server
   npm install
   copy .env.example .env
   ```
   Fill `MONGO_URI`, `JWT_SECRET`, and Cloudinary credentials in `.env`.
   ```bash
   npm run seed
   npm run dev
   ```
3. Frontend (new terminal):
   ```bash
   cd client
   npm install
   copy .env.example .env
   npm run dev
   ```
4. Visit http://localhost:5173

## Seed admin
Seed script creates:
- Email: `admin@zadtravel.com`
- Password: `Admin123!`
Change this password and JWT secret before deploying.

## What's implemented
- Register/login with JWT and role-based admin protection
- Service catalog: flights, boats, cars, stays
- Trip search filters
- Booking creation, customer booking history/status tracking
- Reviews
- Admin dashboard: add/edit/delete services, manage reservations, upload images via Cloudinary
- Responsive premium blue/black/white/silver/gold UI

## Important production note
This is a working booking-management MVP, not a live airline/boat inventory aggregator. Real flight/boat ticket availability, ticket issuance, payment processing, cancellation rules, and supplier feeds require integrations with providers (e.g. airline/OTA APIs, ferry operators, payment gateway) and commercial agreements. Bookings here are requests/records managed by ZAD.
