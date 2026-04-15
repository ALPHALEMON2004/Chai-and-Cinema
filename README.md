# Book My Ticket (Chai And Cinema)

Simple seat-booking backend built with Express + PostgreSQL, with JWT-based auth.

## Tech Stack

- Node.js (ES modules)
- Express 5
- PostgreSQL (`pg` pool)
- JWT (`jsonwebtoken`)
- Password hashing (`bcrypt`)

## Project Structure

```text
.
|-- index.mjs
|-- init.sql
|-- public/
|-- src/
|   |-- auth/
|   |   |-- auth.routes.js
|   |   |-- auth.controller.js
|   |   `-- dto/
|   |-- common/
|   |   |-- ApiError.js
|   |   |-- ApiRespornse.js
|   |   |-- dto/
|   |   `-- middleware/
|   `-- middlewares/
|       `-- auth.midlleware.js
`-- package.json
```

## Prerequisites

- Node.js 18+ (recommended)
- PostgreSQL 14+ running locally
- A database named `ChaiAndCinema`

## Database Setup

The app expects:

- Host: `localhost`
- Port: `5432`
- User: `postgres`
- Password: `postgres`
- Database: `ChaiAndCinema`

Create tables and seed seats in PostgreSQL:

```sql
CREATE TABLE IF NOT EXISTS seats (
	id SERIAL PRIMARY KEY,
	name VARCHAR(255),
	isbooked INT DEFAULT 0
);

INSERT INTO seats (isbooked)
SELECT 0 FROM generate_series(1, 20);

CREATE TABLE IF NOT EXISTS users (
	id SERIAL PRIMARY KEY,
	name VARCHAR(255) NOT NULL,
	email VARCHAR(255) UNIQUE NOT NULL,
	password_hash VARCHAR(255) NOT NULL
);
```

You can also use `init.sql` as reference (it currently contains commented statements).

## Environment Variables

Optional:

- `PORT` (default: `8080`)
- `ACCESS_TOKEN_SECRET_KEY` (default fallback in code: `dev-secret-key`)

If you want, create a `.env` and load it with your preferred approach.

## Installation & Run

```bash
npm install
node index.mjs
```

Server starts on:

- `http://localhost:8080`

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

Example register body:

```json
{
	"name": "Something",
	"email": "something@example.com",
	"password": "123456"
}
```

Example login body:

```json
{
	"email": "something@example.com",
	"password": "123456"
}
```

Login returns an `accessToken`.

### Seats

- `GET /seats` -> list all seats
- `PUT /:id/:name` -> book a seat (requires `Authorization: Bearer <token>`)

Example:

```bash
curl -X PUT "http://localhost:8080/5/Samit" \
	-H "Authorization: Bearer <your_token_here>"
```

## Request Flow

### 1. App Boot

1. `index.mjs` creates a PostgreSQL pool.
2. Express middleware is attached (`cors`, `express.json`, static serving).
3. Auth routes are mounted at `/api/auth`.
4. Seat routes are exposed (`GET /seats`, `PUT /:id/:name`).

### 2. Register Flow (`POST /api/auth/register`)

1. Read `name`, `email`, `password` from request body.
2. Check if user already exists by email.
3. Hash password with bcrypt.
4. Insert user into `users` table.
5. Return created user (without password hash).

### 3. Login Flow (`POST /api/auth/login`)

1. Find user by email.
2. Compare plaintext password with stored hash.
3. On success, sign JWT with user id + email (`2h` expiry).
4. Return profile info + `accessToken`.

### 4. Protected Booking Flow (`PUT /:id/:name`)

1. `verifyToken` middleware extracts and verifies JWT.
2. Middleware confirms user still exists in DB and attaches `req.user`.
3. Handler begins SQL transaction.
4. Seat row is locked (`FOR UPDATE`) only if `isbooked = 0`.
5. If not available -> return `Seat already booked`.
6. If available -> update `isbooked = 1` and `name`.
7. Commit transaction and release connection.

This flow prevents double-booking under concurrent requests.


