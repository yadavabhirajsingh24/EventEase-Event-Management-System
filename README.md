# EventEase – Event Management System

A full-stack individual capstone project for managing events, registrations, bookings and reports.

## Technology
- React + Vite frontend
- Node.js + Express REST API
- MongoDB + Mongoose
- JWT authentication and bcrypt password hashing
- GitHub Actions CI/CD
- Azure App Service deployment

## Roles
- `SUPER_ADMIN`: manage users and roles, view reports, manage all events
- `ORGANISER`: create and manage own events, view participant lists/reports
- `PARTICIPANT`: browse published events, book seats, cancel and view bookings

## Run locally
1. Install Node.js 20+ and MongoDB Atlas account.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env` and fill in MongoDB URI, JWT secret and admin credentials.
4. Create the first admin: `npm run seed:admin`.
5. Start both apps: `npm run dev`.
6. Open `http://localhost:5173`.

The API runs on port 8080. Vite proxies API requests only when a proxy is configured; for local development, add the proxy below to `vite.config.js`:
```js
server: { port: 5173, proxy: { "/api": "http://localhost:8080" } }
```

## API overview
- `POST /api/auth/register` – participant registration
- `POST /api/auth/login` – login and JWT
- `GET /api/events` – published events
- `GET /api/events?all=true` – all events (for management view)
- `POST /api/events` – create event (organiser/admin)
- `PUT /api/events/:id` – update event (owner/admin)
- `DELETE /api/events/:id` – delete event with no bookings
- `POST /api/bookings/:eventId` – reserve a seat
- `GET /api/bookings/mine` – booking history
- `PATCH /api/bookings/:id/cancel` – cancel own booking
- `GET /api/bookings/event/:eventId` – event participants
- `GET /api/reports` – dashboard metrics (organiser/admin)
- `GET /api/auth/users` and `PATCH /api/auth/users/:id/role` – super-admin user administration

## Important notes before submission
- Set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` as environment variables in Azure; never commit `.env`.
- For Azure, create a Node.js 20 App Service (Linux), configure the environment variables, and set startup command to `npm start` if required by the selected App Service configuration.
- Add GitHub repository secret `AZURE_WEBAPP_NAME` and `AZURE_WEBAPP_PUBLISH_PROFILE` for the included deployment workflow.
- The workflow deploys on pushes to `main`. Configure the Azure App Service publish profile in GitHub Actions secrets.
- Add automated tests, input validation, pagination, CSV export, audit logs and screenshots before final academic submission.

## Academic integrity / demo checklist
Demonstrate three roles, duplicate booking prevention, full-capacity rejection, booking cancellation and updated seat counts. Explain the API, database models, JWT flow and CI/CD pipeline during evaluation.
