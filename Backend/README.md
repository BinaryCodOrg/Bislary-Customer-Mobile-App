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
