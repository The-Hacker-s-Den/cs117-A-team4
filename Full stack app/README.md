# Full Stack App

Next.js App Router starter with TypeScript, React Toastify, and Drizzle ORM configured for PostgreSQL.

## Getting started

1. Add your PostgreSQL connection string to `.env` as `DATABASE_URL`.
2. Set `AUTH_SECRET` in `.env` to a random value with at least 32 characters.
3. Install dependencies with `npm install`.
4. Start the development server with `npm run dev`.

## Database

The database connection is exported from `src/db/index.ts`. Define tables in `src/db/schema.ts`, then run `npm run db:generate` and `npm run db:migrate` to generate and apply migrations.

## Authentication endpoints

- `POST /api/auth/register` accepts JSON with `cmsId`, `firstName`, `lastName`, `email`, and `password`. Profile fields from the ERD are optional. Passwords are stored as bcrypt hashes.
- `POST /api/auth/login` accepts JSON with `email` and `password`. A successful response contains the user's public profile and sets a signed, HTTP-only session cookie; invalid credentials return `401`.
- `POST /api/auth/logout` clears the session cookie.

Both endpoints validate the request before accessing the database. They return field validation details with `400` for invalid input. The `/login` and `/register` paths render responsive account pages. Other app routes and non-auth API routes require a valid session; unauthenticated page visits redirect to `/login`, while API requests return `401`.

Available commands: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run db:generate`, `npm run db:migrate`, and `npm run db:studio`.
