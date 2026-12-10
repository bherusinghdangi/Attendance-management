# Employee Attendance Management System

Start from this folder with `npm run dev` (API: http://127.0.0.1:3000). On a fresh install, run `npm ci` and `npm run setup` first. The existing `.env` is not overwritten. The admin signs in with the credentials from that file. Use Node.js 22.13 or later.

| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register | Public; name, email, department, password |
| POST | /api/auth/login | Public; email, password |
| POST | /api/employees | Admin; name, email, department, password |
| GET | /api/employees | Admin |
| GET | /api/employees/:id | Admin |
| PUT | /api/employees/:id | Admin; name, email, department, optional password |
| DELETE | /api/employees/:id | Admin; returns 200, deactivates the employee and keeps their attendance |
| POST | /api/attendance | Employee or admin; date (YYYY-MM-DD), status; admins also supply employeeId |
| GET | /api/attendance | Employee sees own records; admin sees all |
| GET | /api/attendance/:id | Record owner or admin |
| PUT | /api/attendance/:id | Admin; date and status |
| DELETE | /api/attendance/:id | Admin |

Attendance statuses: Present, Absent, Leave. Use the JWT as a Bearer token on protected routes. The backend includes JSON parsing, logging, authentication, authorization, validation and an error handler.

Run `npm test` for integration tests. Run `npm run test:postman` for the five admin requests in the approved plan against an in-memory database, or import `api/Attendance.postman_collection.json` into Postman. In Postman, set the account and employee variables locally, then run the requests in order. Don’t save or share passwords or tokens.

### MongoDB Atlas

Keep connection credentials only in the ignored backend .env file. Set MONGODB_URI to your Atlas driver connection string and MONGODB_DB to a dedicated database name (default: employee_attendance). The Atlas database user needs readWrite for that database, and your computer must be in the project's Atlas IP access list.

For an existing SQLite installation, stop the backend before switching. Set those values in backend/.env, then run npm run migrate:mongodb from backend before running npm run dev. The import preserves numeric IDs, roles, hashed passwords, account state and attendance dates/status. It does not overwrite a different record or modify the old SQLite database. Keep the SQLite file as a backup. With no MONGODB_URI the app runs locally on SQLite; a configured but unreachable MongoDB stops startup rather than silently using SQLite.

### Deploy frontend and API together (Render)

Use a single Node Web Service with the project repository root as its root directory. Do not push backend/.env, SQLite data or backups, or node_modules to Git.

Build command: npm --prefix frontend ci --include=dev && npm --prefix frontend run build && npm --prefix backend ci --omit=dev
Start command: npm --prefix backend start
Health check: /api/health

On the host, set NODE_ENV=production, HOST=0.0.0.0, SERVE_FRONTEND=1, MONGODB_DB=employee_attendance, and use the host-provided PORT. Set the Atlas URI and a fresh JWT_SECRET (at least 32 bytes) as private server environment variables. Set ADMIN_EMAIL and ADMIN_PASSWORD only to initialize a brand-new database. The migrated administrator already exists. Permit the hosting service's specific outbound IP ranges in Atlas. Do not turn off TLS or allow all IP addresses just to make deployment work.

### Render API + Vercel frontend

- Render: Node runtime, Root Directory: backend. Build: npm ci --omit=dev. Start: npm start. Health Check Path: /api/health. Leave SERVE_FRONTEND off. Set NODE_ENV=production, HOST=0.0.0.0, MONGODB_DB=employee_attendance, and add MONGODB_URI and a fresh JWT_SECRET as secrets. Add the service-specific Render outbound CIDR ranges to Atlas, never all IPs.
- Vercel: import the same repository, Root Directory: frontend, Framework Preset: Vite, output: dist. Set VITE_API_URL to the Render HTTPS URL, without a trailing /api. This URL is public; do not set database secrets on Vercel.
- On Render set FRONTEND_ORIGIN to your production Vercel HTTPS origin, without a trailing slash, then redeploy. Sign in and verify the roster after both deployments finish.
