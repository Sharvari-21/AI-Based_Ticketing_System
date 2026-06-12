# 🎫 AI-Powered Support Ticket Dashboard

A full-stack customer support ticket management system with AI-assisted triage, built with the MERN stack (MongoDB, Express, React/Vite, Node.js) and Google Gemini for AI insights.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture Diagram](#architecture-diagram)
- [Folder Structure](#folder-structure)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Setup Steps](#setup-steps)
- [Environment Variables](#environment-variables)
- [AI Workflow Explanation](#ai-workflow-explanation)
- [Deployment Instructions](#deployment-instructions)
- [Scaling Considerations](#scaling-considerations)
- [Trade-offs](#trade-offs)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Project Overview

This application lets support agents manage customer tickets end-to-end:

- **Authentication**: agents sign up / log in with JWT-based auth
- **Ticket lifecycle**: create, view, filter, update status, assign to agents, add internal notes
- **AI Insights**: Gemini-powered ticket summaries, sentiment analysis, priority suggestions, and next-action recommendations — editable and regeneratable by agents
- **Dashboard**: visual overview with KPI cards and four chart types (line, pie, bar, area) summarizing ticket volume, status, priority, and resolution trends

**Tech Stack**

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router v6, Axios, Recharts, React Icons |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |
| AI | Google Gemini API (`@google/generative-ai`) |
| Styling | Plain CSS (no framework) |

---

## Architecture Diagram
┌──────────────────────────────────────────────────────────────────┐

│                            CLIENT (Browser)                        │

│  ┌────────────────────────────────────────────────────────────┐  │

│  │  React + Vite SPA                                            │  │

│  │  ┌───────────┐ ┌──────────┐ ┌────────────┐ ┌─────────────┐  │  │

│  │  │ Dashboard │ │ Ticket   │ │ Ticket      │ │ Create      │  │  │

│  │  │ (Charts)  │ │ List     │ │ Detail+AI   │ │ Ticket Form │  │  │

│  │  └───────────┘ └──────────┘ └────────────┘ └─────────────┘  │  │

│  │        AuthContext  |  ToastContext  |  Axios Interceptor    │  │

│  └────────────────────────────┬───────────────────────────────┘  │

└───────────────────────────────┼────────────────────────────────────┘

│ HTTPS (JWT in Authorization header)

▼

┌──────────────────────────────────────────────────────────────────┐

│                     SERVER (Node.js + Express)                     │

│  ┌────────────┐ ┌──────────────┐ ┌─────────────┐ ┌─────────────┐  │

│  │ /api/auth  │ │ /api/tickets │ │/api/dashboard│ │/api/ai-     │  │

│  │            │ │              │ │   /stats     │ │ insights    │  │

│  └─────┬──────┘ └──────┬───────┘ └──────┬──────┘ └──────┬──────┘  │

│        │               │                 │               │         │

│   ┌────▼────┐    ┌─────▼──────┐   ┌──────▼─────┐  ┌──────▼─────┐  │

│   │ JWT     │    │ Validation │   │ Aggregation │  │  Gemini    │  │

│   │ Auth    │    │ Middleware │   │ Pipelines   │  │  Client    │  │

│   │ Middlew.│    │            │   │             │  │            │  │

│   └─────────┘    └────────────┘   └─────────────┘  └─────┬──────┘  │

└────────────────────────────┬──────────────────────────────┼────────┘

│                              │

▼                              ▼

┌──────────────────┐         ┌──────────────────────┐

│  MongoDB Atlas    │         │  Google Gemini API   │

│  (Mongoose)       │         │  (gemini-2.0-flash)  │

└──────────────────┘         └──────────────────────┘
---
## Folder Structure

support-ticket-dashboard/

├── backend/

│   ├── models/

│   │   ├── User.js               # Agents/admins, bcrypt password hashing

│   │   ├── Customer.js            # Ticket requesters

│   │   ├── Ticket.js              # Core ticket entity

│   │   ├── TicketMessage.js       # Internal notes / comments

│   │   ├── TicketStatusHistory.js # Audit trail of status changes

│   │   └── AIInsight.js           # Stored AI analysis per ticket

│   ├── controllers/

│   │   ├── authController.js

│   │   ├── ticketController.js

│   │   ├── aiController.js

│   │   └── dashboardController.js

│   ├── routes/

│   │   ├── auth.js

│   │   ├── tickets.js

│   │   ├── users.js

│   │   ├── ai.js

│   │   └── dashboard.js

│   ├── middleware/

│   │   ├── auth.js                # JWT verification

│   │   ├── validate.js            # express-validator wrapper

│   │   └── errorHandler.js

│   ├── utils/

│   │   └── geminiClient.js        # Gemini prompt + safe JSON parsing

│   ├── seed.js                    # Demo data seeder

│   ├── server.js

│   └── .env

└── frontend/

└── src/

├── api/axios.js           # Axios instance + interceptors

├── context/

│   ├── AuthContext.jsx

│   └── ToastContext.jsx

├── components/

│   ├── Navbar.jsx

│   ├── TicketCard.jsx

│   ├── TicketFilters.jsx

│   ├── StatusBadge.jsx

│   ├── AIInsightPanel.jsx

│   └── Loader.jsx

├── pages/

│   ├── Login.jsx

│   ├── Signup.jsx

│   ├── Dashboard.jsx      # Hero + KPI cards + Recharts

│   ├── TicketList.jsx

│   ├── TicketDetail.jsx

│   └── CreateTicket.jsx

├── App.jsx

└── index.css              # All styling (no framework)
---

## Database Design

### Entity Relationship Overview
User (1) ──< assigned to >── (N) Ticket

User (1) ──< created by  >── (N) Ticket

Customer (1) ──< has many >── (N) Ticket

Ticket (1) ──< has many >── (N) TicketMessage

Ticket (1) ──< has many >── (N) TicketStatusHistory

Ticket (1) ──< has many >── (N) AIInsight
### Collections

**User**
| Field | Type | Notes |
|---|---|---|
| name, email, password | String | password bcrypt-hashed |
| role | enum: agent, admin | |
| isActive | Boolean | soft-deactivation |

Index: unique on `email`.

**Customer**
| Field | Type |
|---|---|
| name, email, company, phone | String |

Index: unique on `email` (dedupes by email on ticket creation), text index on `name`/`company`.

**Ticket**
| Field | Type | Notes |
|---|---|---|
| title, description | String | |
| status | enum: open, in_progress, pending, resolved, closed | |
| priority | enum: low, medium, high, urgent | |
| customer | ObjectId → Customer | |
| assignedAgent | ObjectId → User, nullable | |
| createdBy | ObjectId → User | |
| tags | [String] | |

Indexes:
- Single-field on `status`, `priority`, `assignedAgent`, `customer`, `createdAt`
- Text index on `title` + `description` (search filter)
- Compound `{status, priority, createdAt}` — optimizes the most common dashboard filter combination

**TicketMessage** — internal notes / comments, indexed `{ticket, createdAt}` for chronological retrieval.

**TicketStatusHistory** — append-only audit log of every status transition (`fromStatus`, `toStatus`, `changedBy`, `note`), indexed `{ticket, createdAt}`.

**AIInsight** — one document **per AI generation attempt** (not overwritten), so regenerations form a history. Fields: `summary`, `suggestedPriority`, `sentiment`, `nextAction`, `confidence`, `status` (success/low_confidence/failed), `isEdited`, `editedBy`, `rawModelResponse`.

### Why separate collections instead of embedding?

Messages, status history, and AI insights are **unbounded, append-only** lists. Embedding them in the Ticket document would hit MongoDB's 16MB document limit on high-traffic tickets and make indexing/pagination of just the ticket list slower. Separate collections also let each be indexed and queried independently.

---

## API Documentation

All routes (except `/auth/*`) require `Authorization: Bearer <token>`.

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create agent/admin account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### Tickets
| Method | Route | Description |
|---|---|---|
| GET | `/api/tickets` | List tickets — query params: `status`, `priority`, `assignedAgent`, `customer`, `search`, `page`, `limit` |
| GET | `/api/tickets/:id` | Full ticket detail (messages, status history, latest AI insight) |
| POST | `/api/tickets` | Create ticket (auto-creates/links customer by email) |
| PATCH | `/api/tickets/:id/status` | Update status (logs to history) |
| PATCH | `/api/tickets/:id/assign` | Assign/unassign agent |
| POST | `/api/tickets/:id/messages` | Add internal note |
| POST | `/api/tickets/:id/ai-insight` | Generate/regenerate AI insight |

### AI Insights
| Method | Route | Description |
|---|---|---|
| PATCH | `/api/ai-insights/:id` | Agent edits an AI-generated insight |

### Users
| Method | Route | Description |
|---|---|---|
| GET | `/api/users/agents` | List active agents (for assignment dropdown) |

### Dashboard
| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | KPI totals + chart data (status/priority breakdown, monthly trends, resolution trend) |

**Response format** — all responses: `{ success: boolean, data: ..., pagination?: {...}, errors?: [...] }`.

---

## Setup Steps

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Backend

```bash
cd backend
npm install
cp .env.example .env    # fill in values, see below
npm run seed             # optional: populate demo data
npm run dev               # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm install recharts react-icons   # if not already installed
npm run dev               # starts on http://localhost:5173
```

Create `frontend/.env`:
VITE_API_URL=http://localhost:5000/api


### First-time use
1. Visit `/signup` to create an agent account, **or**
2. Run `npm run seed` and log in with `admin@codesncoffee.com` / `password123`

---

## Environment Variables

### `backend/.env`

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/support_dashboard` |
| `JWT_SECRET` | Secret for signing JWTs | long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `GEMINI_API_KEY` | Google Gemini API key | from AI Studio |
| `GEMINI_MODEL` | Gemini model name | `gemini-2.0-flash` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |

### `frontend/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

---

## AI Workflow Explanation

1. **Trigger**: agent clicks "Generate AI Insight" on a ticket's detail page.
2. **Context assembly**: backend gathers the ticket's title, description, and up to 10 most recent internal messages.
3. **Prompt**: a system instruction forces Gemini to return strict JSON: `summary`, `suggestedPriority`, `sentiment`, `nextAction`, `confidence`.
4. **Safe parsing**: `safeParseAIJson()` strips markdown fences and validates every field against an allow-list (enum checks for priority/sentiment, type checks for strings/numbers). Invalid output never reaches the database as trusted data.
5. **Storage**: every generation attempt creates a **new** `AIInsight` document — nothing is overwritten, giving a full audit history. The ticket detail endpoint always returns the most recent one.
6. **Confidence handling**: if `confidence < 0.5`, the insight is marked `low_confidence` and the UI shows a visible warning badge — agents are nudged to verify before acting.
7. **Failure handling**: if the Gemini call throws (bad API key, quota, network) or returns unparseable text, a `status: "failed"` record is stored and the UI shows a "Retry Generation" button — the page never crashes.
8. **Human-in-the-loop**: agents can edit any field of an insight (`PATCH /api/ai-insights/:id`), which sets `isEdited: true` and `editedBy`, and can regenerate at any time.

---

## Deployment Instructions

**Backend** (e.g. Render, Railway, Fly.io):
1. Push `backend/` to a Git repo
2. Set environment variables (above) in the platform's dashboard
3. Build command: `npm install` · Start command: `npm start`
4. Use MongoDB Atlas for `MONGO_URI` (whitelist the platform's IPs or allow `0.0.0.0/0` for simplicity)

**Frontend** (e.g. Vercel, Netlify):
1. Push `frontend/` to a Git repo
2. Set `VITE_API_URL` to your deployed backend URL
3. Build command: `npm run build` · Output directory: `dist`

**CORS**: update `CLIENT_URL` in backend `.env` to your deployed frontend domain.

---

## Scaling Considerations

- **Database**: existing indexes cover the required filters. At higher scale, consider sharding `Ticket` by `customer` or `createdAt` range, and archiving `closed` tickets older than N months to a cold collection.
- **AI calls**: Gemini calls are synchronous per-request. At scale, move generation to a **background job queue** (e.g. BullMQ + Redis) so ticket creation isn't blocked and rate limits are respected centrally.
- **Pagination**: ticket list already paginates server-side (default 10/page, max 100) — prevents large payloads as ticket volume grows.
- **Read-heavy dashboard**: `/api/dashboard/stats` aggregations could be cached (Redis, 1-5 min TTL) since they don't need real-time precision.
- **Horizontal scaling**: Express server is stateless (JWT-based auth) — can run multiple instances behind a load balancer without session affinity.

---

## Trade-offs

| Decision | Trade-off |
|---|---|
| AI insight = new doc per generation | More storage over time, but full audit trail and no data loss on regeneration |
| Plain CSS, no framework | More manual responsive work, but zero build overhead and full control over a distinctive look |
| JWT in localStorage | Simple, but vulnerable to XSS — httpOnly cookies would be more secure in production |
| Signup allows choosing `role: admin` | Fast to build/demo, but a real security gap — production should restrict admin creation to existing admins |
| Synchronous Gemini calls | Simple request/response flow, but ticket detail page waits on AI latency when generating |

---

## Known Limitations

- Any signed-up user can self-assign the `admin` role
- No rate-limiting on the AI insight endpoint (Gemini quota could be exhausted by repeated regeneration)
- No real-time updates (no WebSockets) — list/detail views require manual refresh to see others' changes
- Dashboard charts cover only the last 6 months, hardcoded
- No file/attachment support on tickets or messages
- No email notifications to customers

---

## Future Improvements

- Role-based route guards (admin-only user management, agent-only ticket actions)
- WebSocket-based live updates for ticket status/assignment changes
- Rate-limiting + caching layer for AI insight generation
- Customer-facing portal (currently agent-only)
- File attachments on tickets
- Full-text search highlighting in ticket list
- Automated tests (Jest + Supertest for backend, React Testing Library for frontend)
