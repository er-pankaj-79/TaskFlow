# TaskFlow — Task Management Application

A production-ready full-stack Task Management application built for the Full Stack Developer Technical Assessment.

**Live Demo:** `https://your-deployment-url.vercel.app`  
**API Base:** `https://your-api-url.render.com/api`  
**GitHub:** `https://github.com/yourusername/taskflow`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (HTTP-only cookies) |
| Encryption | bcrypt (passwords), AES-256 (descriptions) |
| Deployment | Render (API) + Vercel (Frontend) |

---

## Architecture Overview

```
taskflow/
├── backend/
│   ├── controllers/        # Business logic
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── auth.js         # JWT verification
│   │   └── validate.js     # Input validation + sanitization
│   ├── models/
│   │   ├── User.js         # Mongoose schema (bcrypt pre-hook)
│   │   └── Task.js         # Task schema with compound indexes
│   ├── routes/
│   │   ├── auth.js
│   │   └── tasks.js
│   ├── utils/
│   │   ├── db.js           # MongoDB connection
│   │   └── encryption.js   # AES encrypt/decrypt helpers
│   └── server.js           # Entry point + middleware chain
│
└── frontend/
    └── src/
        ├── app/
        │   ├── layout.js           # Root layout + AuthProvider
        │   ├── page.js             # Redirect logic
        │   ├── login/page.js
        │   ├── register/page.js
        │   └── dashboard/
        │       ├── layout.js       # Protected route guard
        │       └── page.js         # Main task management UI
        ├── components/
        │   ├── Navbar.js
        │   ├── TaskCard.js
        │   └── TaskModal.js
        └── lib/
            ├── api.js              # Axios instance + API helpers
            └── AuthContext.js      # Auth state management
```

---

## Security Implementation

- **Passwords**: Hashed with `bcrypt` (cost factor 12) — never stored in plaintext
- **JWT**: Stored exclusively in `HttpOnly; Secure; SameSite=None` cookies — inaccessible to JS
- **AES Encryption**: Task descriptions are encrypted at rest in MongoDB using AES-256
- **Rate Limiting**: 100 req/15min globally, 10 req/15min on auth routes
- **Input Validation**: All inputs validated and sanitized via `express-validator`
- **Helmet.js**: Sets secure HTTP headers (CSP, X-Frame-Options, etc.)
- **Environment Variables**: All secrets loaded from `.env`, never hardcoded
- **Authorization**: Every task query scoped to `user: req.user._id` — users cannot access others' tasks

---

## Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### Backend

```bash
cd backend
cp .env.example .env
# Fill in your values in .env
npm install
npm run dev    # Runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev    # Runs on http://localhost:3000
```

### Environment Variables

**Backend `.env`:**
```env
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/taskflow
JWT_SECRET=your_secret_here_min_32_characters
JWT_EXPIRES_IN=7d
AES_SECRET_KEY=your_aes_key_exactly_32_chars!!!
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Frontend `.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## API Reference

### Authentication

#### POST `/api/auth/register`
Register a new user.

**Request:**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```
**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": { "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com" } }
}
```

---

#### POST `/api/auth/login`
Login and receive JWT cookie.

**Request:**
```json
{ "email": "jane@example.com", "password": "secret123" }
```
**Response `200`:**
```json
{
  "success": true,
  "data": { "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com" } }
}
```
*Sets `accessToken` as an HTTP-only cookie.*

---

#### POST `/api/auth/logout` `🔒`
Clear the auth cookie.

**Response `200`:** `{ "success": true, "message": "Logged out successfully" }`

---

#### GET `/api/auth/me` `🔒`
Get current user profile.

---

### Tasks `🔒 All routes require authentication`

#### GET `/api/tasks`
List tasks with pagination, filter, and search.

**Query params:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page (max 50) |
| `status` | string | — | Filter: `todo`, `in-progress`, `done` |
| `search` | string | — | Search by title (case-insensitive) |

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "_id": "65a1b2c3d4e5f6a7b8c9d0e1",
        "title": "Build the API",
        "description": "Set up Express routes",
        "status": "done",
        "user": "65a1...",
        "createdAt": "2024-01-12T10:30:00.000Z",
        "updatedAt": "2024-01-12T14:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 24,
      "page": 1,
      "limit": 10,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

#### POST `/api/tasks`
Create a new task.

**Request:**
```json
{ "title": "Deploy to Render", "description": "Set up CI/CD pipeline", "status": "todo" }
```
**Response `201`:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": { "task": { "_id": "...", "title": "Deploy to Render", "status": "todo", ... } }
}
```

---

#### GET `/api/tasks/:id`
Get a single task by ID.

---

#### PUT `/api/tasks/:id`
Update a task (partial update supported).

**Request:**
```json
{ "status": "done" }
```

---

#### DELETE `/api/tasks/:id`
Delete a task. Returns `200` on success, `404` if not found.

---

### Error Format

All errors follow this structure:
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [{ "field": "email", "message": "Valid email required" }]
}
```

| Status | Meaning |
|--------|---------|
| 400 | Validation error |
| 401 | Not authenticated / invalid token |
| 403 | Forbidden |
| 404 | Not found |
| 409 | Conflict (e.g. email taken) |
| 429 | Rate limit exceeded |
| 500 | Server error |

---

## Deployment

### Backend → Render
1. Push code to GitHub
2. Create new **Web Service** on Render
3. Connect your repository
4. Set **Build Command**: `cd backend && npm install`
5. Set **Start Command**: `cd backend && npm start`
6. Add all environment variables from `.env`

### Frontend → Vercel
1. Import repo on Vercel
2. Set **Root Directory** to `frontend`
3. Add `NEXT_PUBLIC_API_URL` pointing to your Render API URL
4. Deploy

---

## AI Usage Disclosure

AI tools (Claude) were used to assist in scaffolding boilerplate, suggesting security patterns, and code structure. All implementation decisions, security logic, encryption approach, and architecture were reviewed, understood, and intentionally chosen by the developer.
