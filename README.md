# 🎉 EventHive – Event & Ticket Booking API

A scalable, modular REST API backend for managing community events, ticket reservations with seat-count inventory, and role-based event organization — built with **Node.js**, **TypeScript**, **Express 5**, and **PostgreSQL**.

---

## 🔗 Important Links

| Resource | URL |
| :--- | :--- |
| **GitHub Repository** | https://github.com/ruhit1000/Event-Hive-Express-Backend |
| **Live Deployment** | https://event-hive-zeta-kohl.vercel.app/ |
| **Interview Video** | `Coming soon` |

---

## 🛠️ Tech Stack

| Technology | Details |
| :--- | :--- |
| **Runtime** | Node.js LTS (22.x / 24.x) |
| **Language** | TypeScript (strict mode) |
| **Framework** | Express.js 5.x |
| **Database** | PostgreSQL (native `pg` Pool — no ORM) |
| **Auth** | JWT (`jsonwebtoken`) |
| **Hashing** | bcrypt (salt rounds: 10) |
| **Validation** | Zod |
| **Hosting** | Vercel |
| **DB Hosting** | NeonDB |

---

## 📂 Folder Structure

```
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── index.ts
    ├── db/
    │   └── index.ts
    ├── middleware/
    │   ├── auth.ts
    │   ├── globalErrorHandler.ts
    │   ├── validate.ts
    │   └── index.d.ts
    ├── types/
    │   └── index.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── sendResponse.ts
    │   └── parseId.ts
    └── modules/
        ├── auth/
        │   ├── auth.route.ts
        │   ├── auth.controller.ts
        │   ├── auth.service.ts
        │   ├── auth.interface.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.route.ts
        │   ├── event.controller.ts
        │   ├── event.service.ts
        │   ├── event.interface.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.route.ts
            ├── booking.controller.ts
            ├── booking.service.ts
            ├── booking.interface.ts
            └── booking.validation.ts
```

---

## ⚙️ Local Setup & Installation

### Prerequisites
- Node.js **22.x** or **24.x**
- PostgreSQL database (local or hosted — e.g. NeonDB)

### Steps

**1. Clone the repository**
```bash
git clone https://github.com/ruhit1000/Event-Hive-Express-Backend.git
cd Event-Hive-Express-Backend
```

**2. Install dependencies**
```bash
npm install
```

**3. Configure environment variables**
```bash
cp .env.example .env
```
Then fill in your own values inside `.env` (see [Environment Variables](#environment-variables) below).

**4. Start the development server**
```bash
npm run dev
```

The server starts on the port defined in your `.env` (default: `8000`).  
Database tables are created automatically on first run.

---

## 🔑 Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```env
NODE_ENV=development
PORT=8000
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

| Variable | Description |
| :--- | :--- |
| `NODE_ENV` | Environment (`development` or `production`) |
| `PORT` | Port the server listens on |
| `DATABASE_URL` | Full PostgreSQL connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry duration (e.g. `1d`, `7d`) |

---

## 👥 User Roles

| Role | Permissions |
| :--- | :--- |
| `attendee` | Register · Login · Browse events · Book tickets · View & cancel own bookings |
| `organizer` | All attendee permissions + Create / Update / Delete own events. **Cannot** book their own events. |

---

## 🌐 API Endpoints

> **Base URL:** `https://event-hive-zeta-kohl.vercel.app/api/v1` (Local: `http://localhost:8000/api/v1`)
> **Auth Header:** `Authorization: Bearer <token>` or `Authorization: <token>`

---

### 🔹 Auth Module

#### `POST /api/v1/auth/signup` — Register a new user

**Access:** Public

**Request Body:**
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```
> `role` is optional — defaults to `attendee`

**Success `201`:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Validation failure (missing / invalid fields) |
| `409` | Email already registered |

---

#### `POST /api/v1/auth/login` — Log in

**Access:** Public

**Request Body:**
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Validation failure |
| `401` | Invalid email or password |

---

### 🔹 Events Module

#### `POST /api/v1/events` — Create an event

**Access:** Protected — `organizer` only

**Request Body:**
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Success `201`:**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Validation failure |
| `401` | Missing / invalid token |
| `403` | Caller is not an organizer |

---

#### `GET /api/v1/events` — Get all events

**Access:** Public  
**Query:** `?search=TypeScript` *(optional — case-insensitive match on title or description)*

**Success `200`:**
```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

---

#### `GET /api/v1/events/:id` — Get a single event

**Access:** Public

**Success `200`:**
```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Invalid id |
| `404` | Event not found |

---

#### `PATCH /api/v1/events/:id` — Update an event

**Access:** Protected — organizer who created the event only

**Request Body** *(at least one field required)*:
```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

> When `total_seats` is updated: `available_seats = new_total_seats − confirmed_tickets_sold`.  
> Returns `400` if the new total is lower than tickets already sold.

**Success `200`:**
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Validation failure / empty body / `total_seats` below tickets sold |
| `401` | Missing / invalid token |
| `403` | Not the owner of the event |
| `404` | Event not found |

---

#### `DELETE /api/v1/events/:id` — Delete an event

**Access:** Protected — organizer who created the event only

> Events with **confirmed** bookings cannot be deleted. Cancelled bookings are removed via cascade delete.

**Success `200`:**
```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Event has confirmed bookings |
| `401` | Missing / invalid token |
| `403` | Not the owner of the event |
| `404` | Event not found |

---

### 🔹 Bookings Module

#### `POST /api/v1/bookings` — Book event tickets

**Access:** Protected — any authenticated user

**Request Body:**
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules:**
1. Event must exist — else `404`
2. Organizers cannot book their own events — `403`
3. Event date must not have passed — else `400`
4. `available_seats` must be ≥ `tickets_booked` — else `400`
5. `total_price = event.price × tickets_booked`
6. `available_seats` decremented atomically

**Success `201`:**
```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Validation failure / insufficient seats / event already passed |
| `401` | Missing / invalid token |
| `403` | Organizer booking their own event |
| `404` | Event not found |

---

#### `GET /api/v1/bookings` — Get my bookings

**Access:** Protected — any authenticated user

> Returns only the current user's bookings, newest first.

**Success `200`:**
```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `401` | Missing / invalid token |

---

#### `PATCH /api/v1/bookings/:id/cancel` — Cancel a booking

**Access:** Protected — booking owner only

**Business Rules:**
1. Booking must exist — else `404`
2. Must be the booking owner — else `403`
3. Booking must not already be cancelled — else `409`
4. Event date must not have passed — else `400`
5. `tickets_booked` restored to `available_seats` atomically

**Success `200`:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Error Cases:**

| Code | Reason |
| :--- | :--- |
| `400` | Invalid id / event already passed |
| `401` | Missing / invalid token |
| `403` | Booking belongs to another user |
| `404` | Booking not found |
| `409` | Booking already cancelled |

---

## 🚨 HTTP Status Code Reference

| Code | Meaning |
| :--- | :--- |
| `200` | Successful `GET`, `PATCH`, `DELETE` |
| `201` | Successful `POST` (resource created) |
| `400` | Validation failure, invalid input, business-rule violation |
| `401` | Missing, expired, or invalid JWT token |
| `403` | Valid token but insufficient role / ownership |
| `404` | Resource not found |
| `409` | Conflict (duplicate email, already-cancelled booking) |
| `500` | Unexpected server or database error |

---

## 🎤 Technical Interview Video

> Link: `Coming soon`

**Questions answered:**
1. JWT Authentication Flow
2. Role-Based Authorization (RBAC)
