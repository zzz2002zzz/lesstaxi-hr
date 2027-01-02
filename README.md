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

## Architecture
```mermaid
flowchart TB
  U["Admin / Employee<br/>(PC or phone)"]

  subgraph FE["Frontend: Next.js on Vercel"]
    P1["Login and Change Password"]
    P2["Admin: Employees and Report"]
    P3["Employee: Attendance"]
  end

  subgraph BE["Backend: Express REST API on Vercel"]
    MW["JWT authentication and role check"]
    A["Auth routes"]
    EM["Employee routes"]
    AT["Attendance routes"]
  end

  subgraph DB["MongoDB Atlas"]
    US[("Users")]
    AD[("Attendance")]
  end

  U --> FE
  FE -->|"/api requests"| BE
  MW --> EM
  MW --> AT
  A --> US
  EM --> US
  AT --> AD
  AT --> US
```

## Screenshots

### Login
![Login page](screenshots/login.png)

### Employee management
![Employee list](screenshots/employees.png)

### Employee profile
![Employee profile](screenshots/profile.png)

### Attendance (check-in and check-out)
![Attendance page](screenshots/attendance.png)

### Monthly report with CSV export
![Monthly report](screenshots/report.png)


## API endpoints
| Method and path | Access | Purpose |
|---|---|---|
| POST /api/auth/login, /logout | Public | Sign in and out |
| POST /api/auth/change-password | Logged in | Change password |
| GET /api/auth/me | Logged in | Current user |
| GET, POST /api/employees | Admin | List/search and add |
| GET, PUT /api/employees/:id | Admin | View and edit |
| PATCH /api/employees/:id/deactivate | Admin | Deactivate |
| POST /api/attendance/check-in, /check-out | Employee | Record work sessions |
| GET /api/attendance/me | Employee | Own history |
| GET /api/attendance/report?employee=&month= | Admin | Monthly report |

## Database design
- **User:** profile details, role, password hash, active status and login lock fields.
- **Attendance:** references a User; stores work date, check-in, check-out and open status.

## Extra feature
- CSV export of the monthly attendance report.
