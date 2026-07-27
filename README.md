# ⚡ Cloudflare Ecosystem Notes Application

A full-stack enterprise-grade Notes application designed natively for the **Cloudflare Ecosystem** (Workers, D1, R2, and Pages).

Built with **Vue 3 (Composition API, TypeScript, Pinia, Vue Router, Tailwind CSS)** on the frontend and **Cloudflare Workers (Hono framework)** on the edge backend.

---

## 🌟 Ecosystem Architecture

```
                               ┌──────────────────────────────────┐
                               │     Cloudflare Pages (SPA)       │
                               │  Vue 3 + Vite + Tailwind + Pinia │
                               └────────────────┬─────────────────┘
                                                │
                                       HTTPS REST Requests
                                                │
                                                ▼
                               ┌──────────────────────────────────┐
                               │   Cloudflare Workers (Backend)   │
                               │     Hono Edge API Router         │
                               └────────┬─────────────────┬───────┘
                                        │                 │
                           SQL Queries  │                 │ R2 Object Storage
                     (Prepared Stmts)   │                 │ (Put / Stream / Delete)
                                        ▼                 ▼
                       ┌──────────────────┐     ┌──────────────────┐
                       │  Cloudflare D1   │     │  Cloudflare R2   │
                       │  SQLite Database │     │   Image Bucket   │
                       └──────────────────┘     └──────────────────┘
```

---

## 📦 Key Technical Specs

### Frontend
- **Framework**: Vue 3 (Composition API with `<script setup lang="ts">`)
- **State Management**: Pinia stores (`useAuthStore`, `useNoteStore`)
- **Routing**: Vue Router 4 with navigation guards (`requiresAuth`)
- **Styling**: Tailwind CSS with Dark Mode support, custom glassmorphism design, responsive layouts, micro-animations
- **Icons**: Lucide Icons (`lucide-vue-next`)

### Backend & Edge Infrastructure
- **Runtime**: Cloudflare Workers (No Node.js server, No Express)
- **Framework**: Hono (`hono`) fast edge framework
- **Database**: Cloudflare D1 (SQL relational database with prepared statements)
- **Storage**: Cloudflare R2 Bucket (`STORAGE`) for image uploads, public image proxy streaming, and image deletions
- **Authentication**: JWT authentication with Web Crypto API (`crypto.subtle`) PBKDF2 password hashing & salt generation
- **CORS**: Configured cross-origin headers for Cloudflare Pages

---

## 📁 Complete Folder Structure

```
.
├── wrangler.jsonc             # Cloudflare Worker configuration & binding declarations (D1, R2)
├── migrations/                # Database migrations for D1
│   ├── 0000_init_schema.sql   # SQL migration creating users & notes tables with indexes
│   └── 0001_seed.sql          # Development seed data
├── worker/                    # Backend Cloudflare Worker (Hono)
│   ├── index.ts               # Entrypoint: CORS, routes, R2 streaming, error handling
│   ├── types.ts               # Env bindings (DB, STORAGE, JWT_SECRET) & Data models
│   ├── middleware/
│   │   └── auth.ts            # JWT authentication middleware
│   ├── repositories/          # Repository Pattern for D1 queries
│   │   ├── user.repository.ts # User SQL operations
│   │   └── note.repository.ts # Notes CRUD, search, filter, & stats SQL queries
│   ├── routes/
│   │   ├── auth.routes.ts     # Register, Login, Me endpoints
│   │   └── notes.routes.ts    # Notes CRUD & R2 image upload/delete endpoints
│   └── utils/
│       ├── crypto.ts          # Native Web Crypto PBKDF2 hashing & JWT signing
│       └── validation.ts      # Payload input validators
├── src/                       # Frontend SPA (Vue 3)
│   ├── assets/                # Tailwind base CSS and glassmorphic styles
│   ├── components/            # Vue UI Components
│   │   ├── Navbar.vue         # Top navigation, dark mode toggle, search input
│   │   ├── NoteCard.vue       # Note display card with R2 thumbnail preview
│   │   ├── NoteModal.vue      # Create/Edit modal with image uploader
│   │   └── StatCard.vue       # Metric card for dashboard analytics
│   ├── views/                 # Views & pages
│   │   ├── DashboardView.vue  # Stats, latest notes, user profile overview
│   │   ├── NotesView.vue      # Notes manager, category filter, live search
│   │   ├── ProfileView.vue    # User profile & architecture specs
│   │   ├── LoginView.vue      # Glassmorphic login page
│   │   └── RegisterView.vue   # Registration page
│   ├── stores/                # Pinia state stores
│   │   ├── auth.ts            # User auth, JWT token, login/logout logic
│   │   └── notes.ts           # Notes CRUD, filtering, search, and image upload
│   ├── services/
│   │   └── api.ts             # Fetch wrapper with Bearer token injection
│   ├── router/
│   │   └── index.ts           # Route definitions & navigation guards
│   ├── App.vue                # Main layout wrapper
│   └── main.ts                # App mount entry point
├── package.json               # Scripts & dependencies
├── vite.config.ts             # Vite build & API proxy setup
├── tailwind.config.js         # Tailwind configuration
└── .github/
    └── workflows/
        └── deploy.yml         # GitHub Actions deployment pipeline
```

---

## 🛠️ Local Setup & Development Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Database Migrations & Seed Data
Execute D1 SQL migrations locally using Wrangler's Miniflare simulation:
```bash
# Run schema migration
npm run d1:migrate:local

# Seed initial test data
npm run d1:seed:local
```

### 3. Start Backend Worker in Dev Mode
```bash
npm run worker:dev
```
The Worker will start on `http://127.0.0.1:8787`.

### 4. Start Frontend Vite Dev Server
In a second terminal:
```bash
npm run dev
```
Open `http://localhost:5173`. Vite automatically proxies `/api/*` requests to your local Cloudflare Worker on port 8787.

---

## 🔑 Demo Account Credentials
- **Email**: `demo@example.com`
- **Password**: `password123`

---

## 🚀 Cloudflare Production Deployment Guide

### Step 1: Create Cloudflare D1 Database
```bash
npx wrangler d1 create notes-db
```
Copy the returned `database_id` into your `wrangler.jsonc`:
```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "notes-db",
    "database_id": "<YOUR_D1_DATABASE_ID>"
  }
]
```

Execute migrations on remote Cloudflare D1:
```bash
npm run d1:migrate:prod
```

### Step 2: Create Cloudflare R2 Bucket
```bash
npx wrangler r2 bucket create notes-images
```

### Step 3: Deploy Backend Cloudflare Worker
```bash
npm run worker:deploy
```

### Step 4: Deploy Frontend to Cloudflare Pages
```bash
npm run build
npx wrangler pages deploy dist --project-name=cloudflare-notes-app
```

---

## 🔒 Security & Architecture Explanations

1. **Web Crypto Password Hashing**: Passwords are never stored in plaintext. They are salted with 16 random bytes and derived using `PBKDF2` (100,000 iterations of SHA-256) inside `worker/utils/crypto.ts`.
2. **JWT Authorization**: Web Crypto HMAC SHA-256 creates signed JWT tokens sent in the `Authorization: Bearer <token>` header and validated by `worker/middleware/auth.ts`.
3. **Cloudflare R2 Object Storage**: Note images are uploaded via multipart form requests to `/api/notes/:id/image`, written directly into the R2 bucket (`c.env.STORAGE`), and streamed back through `/api/images/:key`. Deleting a note automatically purges its associated object from R2.
