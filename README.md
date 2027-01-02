# LessTaxi Mini HR & Attendance System

**Live app:** https://lesstaxi-hr-iota.vercel.app
**API:** https://lesstaxi-hr-api.vercel.app

## Features
- Admin and employee login with role-based access
- Temporary passwords with forced change on first login
- Add, view, edit, search and deactivate employees
- Multiple check-in/check-out sessions per day
- Monthly attendance report with daily and month totals

## Tech stack
Next.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcrypt. Both apps are hosted on Vercel.

## Run locally
Requires Node.js (latest LTS) and a MongoDB Atlas database.

### Backend
```bash
cd server
npm install
node seedAdmin.js   # creates the first admin
node server.js
```

Create `server/.env` first:

| Variable | Purpose |
|---|---|
| MONGODB_URI | Atlas connection string |
| JWT_SECRET | Long random string for signing tokens |
| PORT | Optional, defaults to 5000 |
| ADMIN_EMAIL | First admin's email (used by seed script) |
| ADMIN_PASSWORD | First admin's password (used by seed script) |
| NODE_ENV | Set to `production` when deployed |

### Frontend
```bash
cd client
npm install
npm run dev
```
Open http://localhost:3000. `API_URL` sets the backend address (default `http://localhost:5000`).

## Design notes
- Passwords are hashed with bcrypt. The JWT is kept in an HTTP-only cookie.
- Next.js forwards `/api` requests to Express.
- A partial unique index allows only one open session per employee.
- Timestamps are set by the server and stored in UTC. Days are grouped in Asia/Colombo time.
- A session crossing midnight counts towards its check-in date.
- Open sessions are not included in totals.

## Known limitations
- Login locks per account after 5 failures; there is no per-IP limit.
- No automated tests.

## AI tools
An AI assistant was used for guidance and code during development.
