# Marketflow — Multi-Vendor Ecommerce Platform (MERN)

A full-stack, multi-vendor marketplace built with MongoDB, Express, React, and Node. Three roles — **Buyer**, **Seller**, and **Admin** — each get a fully working, role-specific experience: browsing and checkout for buyers, a product/order/revenue dashboard for sellers, and platform-wide moderation and analytics for admins.

> Payments are **simulated** — there is no real payment gateway wired in (no Stripe/Razorpay keys needed). Card, UPI, and Cash on Delivery flows all work end-to-end against the database (stock is decremented, orders are created, invoices are generated), but no money moves anywhere.

## **Intern ID:** CITS6160

## Tech stack

**Frontend:** React 19, Vite, React Router v7, Tailwind CSS v4, Framer Motion, Axios, React Hook Form + Zod, React Hot Toast, Lucide React, Recharts

**Backend:** Node.js, Express, MongoDB + Mongoose, JWT auth, bcryptjs, Multer + Cloudinary (image uploads), Helmet, Morgan, express-validator, express-mongo-sanitize, express-rate-limit

---

## Project structure

```
mvp-ecommerce/
├── server/                 # Express API
│   ├── controllers/        # Thin HTTP handlers
│   ├── services/           # Business logic (this is where the real work happens)
│   ├── models/              # Mongoose schemas
│   ├── routes/
│   ├── middleware/          # auth, error handling, uploads, validation
│   ├── validators/
│   ├── utils/               # token/order-number generators, cloudinary helper, seed script
│   └── server.js
└── client/                  # React app
    └── src/
        ├── api/              # one file per resource, thin axios wrappers
        ├── context/          # AuthContext, CartContext, ThemeContext
        ├── components/       # layout, ui, product, cart, dashboard
        ├── pages/            # buyer, seller, admin, auth, shared
        └── routes/           # ProtectedRoute (role-based route guards)
```

Clean architecture is followed throughout the backend: **controllers stay thin** (parse request → call service → shape response), and all business logic (stock checks, payment simulation, coupon math, analytics aggregation) lives in `services/`.

---

## Prerequisites

- Node.js 18+ and npm
- A MongoDB connection string — either a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster or a local `mongod` instance
- A free [Cloudinary](https://cloudinary.com/users/register/free) account (for product/category/avatar image uploads)

---

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and fill in:

```
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/mvp-ecommerce
JWT_SECRET=<a long random string>
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Seed the database with demo users, categories, and products:

```bash
npm run seed
```

This creates:

| Role   | Email            | Password    | Notes                         |
| ------ | ---------------- | ----------- | ----------------------------- |
| Admin  | admin@demo.com   | password123 |                               |
| Seller | seller1@demo.com | password123 | approved, has products        |
| Seller | seller2@demo.com | password123 | approved, has products        |
| Seller | seller3@demo.com | password123 | pending approval, for testing |
| Buyer  | buyer@demo.com   | password123 | has a saved address           |

Start the API:

```bash
npm run dev      # nodemon, auto-restart
# or
npm start
```

The API runs on `http://localhost:5000` by default.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000` (see `vite.config.js`) — no extra env config needed for local development.

### 3. Try it out

1. Log in as `buyer@demo.com` → browse products, add to cart, apply coupon `WELCOME10`, check out with a simulated card/UPI/COD payment, view the invoice, cancel an order.
2. Log in as `seller1@demo.com` → view the seller dashboard (revenue chart, low-stock alerts, top products), add/edit a product, fulfill an order, create a coupon.
3. Log in as `admin@demo.com` → approve `seller3@demo.com`, approve/reject pending products, view platform-wide analytics, manage categories.

---

## Notes on the payment simulation

- **Card:** any card number works and is marked "paid" — except one ending in `0000`, which simulates a decline.
- **UPI:** any UPI ID is marked "paid" — except one starting with `fail@`, which simulates a decline.
- **Cash on delivery:** always accepted, marked "pending" until delivery.

This lets you demo both the happy path and the failure path without any real payment processor.

---

## What's deliberately scoped for a first pass

This is a large brief (three roles, ~40 features). Everything listed is implemented and functional end-to-end — but a few areas are intentionally simple rather than exhaustive, and would be the natural next iteration:

- Notifications are in-app/polling only (no WebSocket/push).
- Seller/Admin tables are simple HTML tables rather than a virtualized data-grid — fine at demo scale, would want pagination-heavy virtualization at real scale.
- Invoice view uses the browser's native print-to-PDF rather than a generated PDF file.

---

## Security features implemented

- JWT auth with httpOnly cookie + Bearer token support
- bcrypt password hashing
- Role-based route protection (frontend guards + backend middleware)
- express-validator on all write endpoints
- express-mongo-sanitize against NoSQL injection
- Helmet security headers, CORS locked to the client origin
- Rate limiting on the API
