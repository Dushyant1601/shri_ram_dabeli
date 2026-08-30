# Shree Ram Dabeli Center — Website + CRM (Proof of Concept)

A working full-stack demo built for **Shree Ram Dabeli Center**, Gwalior (using its real
address, phone, hours, and Google rating). It has a real Node.js/Express backend and API —
this is not a mock; orders, menu changes, and logins are all handled by the server and
saved to disk.

```
srdc/
├── backend/     Express API + server (Node.js)
└── frontend/    Storefront (index.html) + staff CRM (admin.html)
```

## What's included

**Public website** (`frontend/index.html`)
- Menu, About, Location sections pulling live data from the API
- Shopping cart → checkout → order placed via `POST /api/orders`
- Server generates a real order ID, itemised receipt, and a **scannable QR code** (PNG,
  generated with the `qrcode` npm package) for every order
- Embedded Google Map + a working **Get Directions** button and WhatsApp/call links
- Payment step currently **simulates** Cash or UPI — see "Adding real payments" below

**Staff CRM** (`frontend/admin.html`)
- Real login backed by the API (`POST /api/auth/login`), passwords hashed with bcrypt,
  sessions are signed JWTs — not a front-end trick
- Dashboard: total orders, revenue, average order value, pending count, 7-day revenue
  chart, top-selling items
- Orders: every order placed on the site, updatable status (Pending → Preparing → Ready →
  Completed/Cancelled), reprintable receipt + QR
- Menu manager: add / remove items, toggle sold-out, live on the storefront instantly
- Customers: automatically built from order history
- Logout, and protected API routes that reject requests without a valid session

## Running it locally

Requires [Node.js](https://nodejs.org) 18+.

```bash
cd backend
cp .env.example .env      # edit if you want a different admin password/JWT secret
npm install
npm start
```

Then open **http://localhost:4000** — that single server serves both the API and the
frontend (no separate frontend server needed).

- Storefront: `http://localhost:4000/`
- Staff CRM: `http://localhost:4000/admin.html`
- Demo login: whatever you set in `.env` (`ADMIN_USERNAME` / `ADMIN_PASSWORD`), defaults
  to **admin / admin123**

Orders and menu changes are saved as JSON files under `backend/data/` and persist between
restarts.

## Deploying this proof of concept

Any Node hosting works since it's a single Express server. Two easy options:

**Render / Railway (recommended for a quick client demo)**
1. Push this folder to a GitHub repo.
2. Create a new Web Service, root directory `backend`, build command `npm install`,
   start command `npm start`.
3. Add environment variables from `.env.example` (at minimum set a real `JWT_SECRET` and
   a non-default `ADMIN_PASSWORD`).
4. Deploy — you'll get a public URL you can hand to the customer.

**Your own VPS**
1. `git clone` the repo, `cd backend && npm install`.
2. Set env vars (or copy `.env.example` to `.env` and edit).
3. Run with a process manager: `pm2 start server.js --name srdc` (or a systemd service).
4. Put Nginx in front for HTTPS and your domain.

> Note: the included data layer stores orders/menu as JSON files on the server's disk.
> That's fine for a proof of concept or a low-traffic single-location shop, but most
> hosts (Render free tier, serverless platforms) reset the filesystem on redeploy. For a
> permanent production deployment, swap `backend/db.js` for a real database (Postgres,
> MySQL, or MongoDB) — every route only talks to the data layer through that one file, so
> the change is contained.

## Adding real payments

Checkout currently offers "Cash on Pickup/Delivery" and a simulated "UPI (Simulated)"
option — no money actually moves. To accept real payments:

1. Sign up for a gateway that supports UPI/cards in India (Razorpay, PhonePe, Cashfree).
2. Add their keys to `.env`.
3. In `backend/routes/orders.js`, before marking an order as placed, create a payment
   order with the gateway's SDK and return their checkout details to the frontend instead
   of jumping straight to the receipt.
4. Verify the payment webhook/signature server-side before marking the order paid.

This is intentionally left out of the proof of concept since it requires the customer's
own merchant account and credentials.

## Security notes before going live

- Change `JWT_SECRET` and the seeded admin password (`.env`) — the defaults are for demo
  use only.
- Add HTTPS (via your host or a reverse proxy) so login credentials aren't sent in plain
  text.
- Consider rate-limiting `/api/auth/login` and `/api/orders` against abuse.
- If you add more staff accounts, give each one their own login rather than sharing
  `admin`.

## Real data used

Business details (name, address, phone, hours, Google rating/review count) were pulled
from the shop's public Google Maps listing at the time this was built. Menu items and
prices are illustrative — please confirm the actual menu and pricing with the owner
before publishing.
