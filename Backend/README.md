# Backend

Node.js + Express backend for the water loyalty app.

## Setup

1. Copy `.env.example` to `.env`.
2. Install dependencies:

```bash
npm install
```

3. Start the backend:

```bash
npm run dev
```

The API runs on `http://localhost:4000` by default.

## Database

- If `MONGODB_URI` is provided, the backend uses that MongoDB instance.
- If `MONGODB_URI` is empty, the backend falls back to `mongodb-memory-server` for local development.

## Seed

```bash
npm run seed
```

This resets and recreates the demo data, including:

- `Amit Kumar`
- phone: `+91 98765 43210`
- referral code: `AMIT50`
- loyalty wallet, rewards, transactions, notifications, and bottle orders

## Test

```bash
npm test
```

## Main API routes

- `POST /api/auth/otp/request`
- `POST /api/auth/otp/verify`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/users/me`
- `GET /api/loyalty/summary`
- `GET /api/loyalty/transactions`
- `POST /api/loyalty/scan`
- `GET /api/rewards`
- `POST /api/rewards/:rewardId/redeem`
- `POST /api/orders/bottles`
- `GET /api/orders/recent`
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `GET /api/referrals/me`
- `POST /api/referrals/apply`
- `POST /api/referrals/share`

## Web Admin Portal (separate from mobile app)

Mobile customers use the **`users`** collection and OTP login (`/api/auth/*`).

Web admins use the **`AdminTable`** MongoDB collection and email + password login (`/api/admin/auth/login`).  
**No admin credentials in `.env`** — create documents yourself in MongoDB.

Document shape:

```json
{
  "name": "Usama Faheem Ahmed",
  "email": "usamafaheemahmed80@gmail.com",
  "Password": "<bcrypt hash>",
  "role": "Admin",
  "active": true
}
```

`Password` must be a **bcrypt hash**, not plain text.  
Login is **two steps**: (1) email + password → OTP emailed to admin, (2) verify OTP → JWT.

Helper script (uses `MONGODB_URI` from `.env` only):

```bash
npm run admin:create -- --name "Usama Faheem Ahmed" --email "you@gmail.com" --password "your-password"
```

### Register Super Admin (API only — no WebAdminPortal form)

Set `SUPER_ADMIN_BOOTSTRAP_SECRET` in `.env`, then call once from Postman/curl:

```http
POST /api/admin/auth/register/super-admin
x-super-admin-bootstrap-key: <SUPER_ADMIN_BOOTSTRAP_SECRET>
Content-Type: application/json

{
  "name": "Usama Faheem Ahmed",
  "email": "usamafaheemahmed80@gmail.com",
  "password": "minimum-8-chars"
}
```

Creates `role: "SuperAdmin"` in **AdminTable**. Use the normal **login + email OTP** flow on the portal afterward.

Admin API:

- `POST /api/admin/auth/register/super-admin` — bootstrap secret header (not public UI)
- `POST /api/admin/auth/login` — step 1
- `POST /api/admin/auth/verify-otp` — step 2
- `GET /api/admin/dashboard`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:orderId/status`
- `GET /api/admin/events/stream?token=...`
