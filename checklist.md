# ✅ EventHive – Project Feature Checklist

> Auto-generated from the README specification. Checked items are verified as implemented in the codebase.

---

## 🛠️ Technology Stack & Architecture

- [x] Node.js LTS runtime (22.x or 24.x)
- [x] TypeScript with strict mode enabled (`strict: true`)
- [x] Express.js **5.x** (`"express": "^5.3.0"`)
- [x] Feature-based modular architecture (`route → controller → service`)
- [x] PostgreSQL with native `pg` (`Pool`) driver — no ORM
- [x] Raw SQL with parameterized queries (`$1, $2, ...`) to prevent SQL injection
- [x] `bcrypt` for password hashing (salt rounds: 10)
- [x] `jsonwebtoken` for JWT generation & verification
- [x] `zod` for request body validation via custom middleware
- [x] Centralized error-handling middleware (`globalErrorHandler`)
- [x] Custom `AppError` class for structured error throwing

---

## 👥 User Roles & Permissions

- [x] `attendee` role — register, login, browse events, book tickets, view/cancel own bookings
- [x] `organizer` role — all attendee permissions plus create/update/delete own events
- [x] Organizers **cannot** book their own events (rejected with `403`)
- [x] Role defaults to `attendee` when omitted on registration

---

## 🗄️ Database Schema

### `users` Table
- [x] `id` — Primary Key (auto identity)
- [x] `name` — `NOT NULL`
- [x] `email` — `UNIQUE`, `NOT NULL`
- [x] `password` — `NOT NULL` (hashed, never returned in responses)
- [x] `role` — Default `attendee`, `CHECK (role IN ('attendee', 'organizer'))`
- [x] `created_at` / `updated_at` — auto timestamps with trigger

### `events` Table
- [x] `id` — Primary Key (auto identity)
- [x] `title`, `description`, `category`, `date`, `location` — `NOT NULL`
- [x] `total_seats` — `NOT NULL`, `CHECK (total_seats > 0)`
- [x] `available_seats` — `NOT NULL`, `CHECK (available_seats >= 0 AND available_seats <= total_seats)`
- [x] `price` — `NOT NULL`, `CHECK (price >= 0)`, `NUMERIC(10, 2)`
- [x] `organizer_id` — Foreign Key referencing `users(id)`
- [x] `created_at` / `updated_at` — auto timestamps with trigger

### `bookings` Table
- [x] `id` — Primary Key (auto identity)
- [x] `event_id` — Foreign Key referencing `events(id)` with `ON DELETE CASCADE`
- [x] `attendee_id` — Foreign Key referencing `users(id)`
- [x] `tickets_booked` — `NOT NULL`, `CHECK (tickets_booked > 0)`
- [x] `total_price` — `NOT NULL`, `NUMERIC(10, 2)`, auto-calculated as `tickets_booked * event.price`
- [x] `status` — Default `confirmed`, `CHECK (status IN ('confirmed', 'cancelled'))`
- [x] `created_at` / `updated_at` — auto timestamps with trigger

---

## 🔐 Authentication

- [x] JWT payload contains `{ id, role }`
- [x] Environment variables: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`
- [x] Auth middleware accepts both `Authorization: Bearer <token>` and `Authorization: <token>`
- [x] Missing/malformed/expired token returns `401`
- [x] Valid token with wrong role returns `403`
- [x] Auth middleware attaches decoded payload to `req.user`
- [x] TypeScript declaration file extends `Express.Request` with `user` property (`index.d.ts`)
- [x] Resource existence checked (`404`) before ownership/permission (`403`)

> ~~⚠️ **Bug noted:** In `auth.ts`, when a role mismatch occurs, the response returns `401` (`statusCode: 401`) instead of the required `403`.~~

---

## 🌐 API Endpoints

### 🔹 Authentication Module

#### 1. User Registration — `POST /api/v1/auth/signup`
- [x] Endpoint path and HTTP method correct
- [x] Access: Public
- [x] Accepts `name`, `email`, `password`, `role` (optional, defaults to `attendee`)
- [x] Returns `201` with user data (excluding password)
- [x] Returns `409` on duplicate email
- [x] Returns `400` on invalid role
- [x] Returns `400` on Zod validation failure

#### 2. User Login — `POST /api/v1/auth/login`
- [x] Endpoint path and HTTP method correct
- [x] Access: Public
- [x] Accepts `email` and `password`
- [x] Returns `200` with JWT token and user object
- [x] Returns `401` on invalid email or password (same message for both)
- [x] Returns `400` on Zod validation failure
- [x] Login error responses use correct status code

---

### 🔹 Events Module

#### 3. Create Event — `POST /api/v1/events`
- [x] Endpoint path and HTTP method correct
- [x] Access: Protected, `organizer` role only
- [x] `organizer_id` extracted from JWT (`req.user.id`), not from request body
- [x] `available_seats` initialized equal to `total_seats` on create
- [x] Returns `201` with full event object
- [x] Returns `401` on missing/invalid token
- [x] Returns `403` if caller is not an organizer
- [x] Returns `400` on Zod validation failure

#### 4. Get All Events — `GET /api/v1/events`
- [x] Endpoint path and HTTP method correct
- [x] Access: Public
- [x] Optional `?search=` query parameter with case-insensitive `ILIKE` on `title` or `description`
- [x] Returns all events ordered by `created_at DESC` when no search query
- [x] Returns `200` with array; empty array `[]` when no results

#### 5. Get Single Event — `GET /api/v1/events/:id`
- [x] Endpoint path and HTTP method correct
- [x] Access: Public
- [x] Returns `200` with full event object including nested `organizer` (`id`, `name`, `email`)
- [x] Returns `400` on invalid (non-numeric) id
- [x] Returns `404` when event not found

#### 6. Update Event — `PATCH /api/v1/events/:id`
- [x] Endpoint path and HTTP method correct
- [x] Access: Protected, only the organizer who created the event
- [x] Only fields present in request body are updated (dynamic `SET` clause)
- [x] All SQL values remain parameterized
- [x] Seat adjustment business rule: `available_seats = new_total_seats - confirmed_sold`
- [x] Returns `400` if `total_seats` would go below confirmed tickets sold
- [x] Returns `200` with updated event object
- [x] Returns `400` on empty body / no valid fields
- [x] Returns `401` on missing/invalid token
- [x] Returns `403` if not the owner of the event
- [x] Returns `404` if event not found
- [x] Zod validation schema (`updateEventSchema`) in place

#### 7. Delete Event — `DELETE /api/v1/events/:id`
- [x] Endpoint path and HTTP method correct
- [x] Access: Protected, only the organizer who created the event
- [x] Returns `400` if event has confirmed bookings
- [x] Cancelled bookings cascade-deleted with the event (`ON DELETE CASCADE`)
- [x] Returns `200` with `"data": null`
- [x] Returns `401` on missing/invalid token
- [x] Returns `403` if not the owner
- [x] Returns `404` if event not found

---

### 🔹 Bookings Module

#### 8. Book Event Tickets — `POST /api/v1/bookings`
- [x] Endpoint path and HTTP method correct
- [x] Access: Protected (any authenticated user)
- [x] Accepts `event_id` and `tickets_booked`
- [x] Returns `404` if event not found
- [x] Returns `403` if organizer tries to book their own event
- [x] Returns `400` if event date has already passed
- [x] Returns `400` if `available_seats < tickets_booked`
- [x] `total_price` calculated as `event.price * tickets_booked`
- [x] Decrements `available_seats` on the event atomically (transaction)
- [x] Returns `201` with booking record (`status: "confirmed"`)
- [x] Zod validation schema (`createBookingSchema`) in place

#### 9. Get User Bookings — `GET /api/v1/bookings`
- [x] Endpoint path and HTTP method correct
- [x] Access: Protected (any authenticated user)
- [x] Returns only the current user's bookings (`req.user.id`), newest first
- [x] Nested `event` object with `id`, `title`, `date`, `location`
- [x] Returns `200` with array; empty array `[]` when no bookings
- [x] Returns `401` on missing/invalid token

#### 10. Cancel Booking — `PATCH /api/v1/bookings/:id/cancel`
- [x] Endpoint path and HTTP method correct
- [x] Access: Protected (booking owner only)
- [x] Returns `404` if booking not found
- [x] Returns `403` if booking belongs to another user
- [x] Returns `409` if booking is already cancelled
- [x] Returns `400` if event date has already passed
- [x] Updates booking status to `cancelled`
- [x] Restores `tickets_booked` back to `available_seats` on the event (atomically)
- [x] Returns `200` with updated booking object

---

## 🚨 Response Patterns

- [x] Standard success shape: `{ success: true, message, data }`
- [x] Standard error shape: `{ success: false, message, errors? }`
- [x] `sendResponse` utility used consistently across controllers
- [x] HTTP status codes correctly mapped (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`)
- [x] Stack traces / raw SQL errors never exposed *(global error handler logs `err.stack` to console only; not sent in response — safe)*
- [x] Business-rule failure messages are descriptive (e.g., "Insufficient seats available")

---

## 📂 Project Structure

- [x] `src/app.ts` — Express app setup
- [x] `src/server.ts` — Server entry point
- [x] `src/config/` — Environment config (`index.ts`)
- [x] `src/db/` — Database pool + schema init (`index.ts`)
- [x] `src/middleware/auth.ts` — JWT auth middleware
- [x] `src/middleware/globalErrorHandler.ts` — Centralized error handler
- [x] `src/middleware/validate.ts` — Zod validation middleware
- [x] `src/middleware/index.d.ts` — TypeScript declaration for `req.user`
- [x] `src/utils/AppError.ts` — Custom error class
- [x] `src/utils/sendResponse.ts` — Uniform response helper
- [x] `src/utils/parseId.ts` — Safe integer ID parsing
- [x] `src/types/index.ts` — Shared types and constants
- [x] `src/modules/auth/` — Auth module (route, controller, service, interface)
- [x] `src/modules/event/` — Event module (route, controller, service, interface, validation)
- [x] `src/modules/booking/` — Booking module (route, controller, service, interface, validation)

---

## 📬 Submission Requirements

- [x] `README.md` filled with project overview, setup instructions, API documentation
- [x] `.env.example` file included
- [ ] Live deployment on **Render**, **Railway**, or **Vercel**
- [ ] PostgreSQL hosted on **NeonDB**, **Supabase**, or **Aiven**
- [ ] GitHub repository made **public**
- [ ] At least **10 meaningful commits** showing progressive development *(currently 14 commits ✓)*
- [ ] Live deployment URL added to README
- [ ] Technical interview video recorded (any 2 of 5 questions, 2–4 min each)
- [ ] Interview video uploaded to Google Drive (public) or YouTube (Unlisted)
- [ ] Interview video link added to README and submission
