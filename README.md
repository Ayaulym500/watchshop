# WristWatch Shop — NoSQL Web Application

**Course:** Advanced Databases (NoSQL)  
**Topic:** Online shop of wrist watches  
**Stack:** Node.js + Express + MongoDB (Mongoose) + Vanilla HTML/CSS/JS  

This project matches the course requirements: REST API, MongoDB (NoSQL), full CRUD, authentication/authorization, advanced update/delete operators, multi-stage aggregations, and compound indexes. fileciteturn0file0L1-L70

---

## 1) Project structure

```
watchshop/
  server/        # Express + MongoDB API
  client/        # Static frontend (HTML/CSS/JS)
  report/        # Report template (markdown) + API docs
```

---

## 2) Quick start (local)

### Prerequisites
- Node.js 18+
- MongoDB (local) OR MongoDB Atlas connection string

### Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### Frontend
Open `client/pages/index.html` in a browser, or use VSCode Live Server.

> If you run the backend on a different port/host, update `client/js/config.js`.

---

## 3) Environment variables

Create `server/.env` based on `.env.example`:

- `MONGODB_URI` (required)
- `JWT_SECRET` (required)
- `PORT` (optional, default 5000)
- `CLIENT_ORIGIN` (optional, default http://127.0.0.1:5500)

---

## 4) Seed data (optional)

```bash
cd server
npm run seed
```

This creates:
- Admin user: `admin@watchshop.test` / `Admin123!`
- User: `user@watchshop.test` / `User123!`
- ~15 watches

---

## 5) API overview (main endpoints)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET  /api/auth/me`

### Watches
- `GET  /api/watches` (search/filter/sort/pagination)
- `GET  /api/watches/:id`
- `POST /api/watches` (admin)
- `PUT  /api/watches/:id` (admin)
- `DELETE /api/watches/:id` (admin)

Advanced updates:
- `PATCH /api/watches/:id/stock/inc`  (admin) — `$inc`
- `PATCH /api/watches/:id/images`     (admin) — `$push/$pull`
- `DELETE /api/watches/:id/reviews/:reviewId` (admin/owner) — `$pull`

### Orders
- `POST /api/orders` (user)
- `GET  /api/orders/my` (user)
- `GET  /api/orders` (admin)
- `GET  /api/orders/:id` (user/admin)
- `PATCH /api/orders/:id/status` (admin) — advanced update
- `DELETE /api/orders/:id` (admin) — advanced delete

### Stats (aggregation)
- `GET /api/stats/sales-by-brand` — multi-stage pipeline
- `GET /api/stats/top-watches` — multi-stage pipeline

Full API examples are in `report/API.md`.

---

## 6) Notes for submission
- Upload your report (PDF/DOCX) + GitHub link per course rules.
- Ensure `.env` is NOT committed (only `.env.example` is provided).
