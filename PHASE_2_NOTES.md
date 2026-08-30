# PHASE 2 — What Changed

## Setup
```bash
cd backend
npm install
npm run dev   # or: npm start
```
Server runs on http://localhost:4000 and serves the frontend too.
Admin login: admin / admin123 (from backend/.env)

## Backend changes

### backend/routes/orders.js (rewritten)
- Mandatory, validated customer mobile (`^[6-9]\d{9}$`) on every order — rejected with a
  clear error if missing/invalid.
- Explicit `orderType`: 'Pickup' | 'Delivery', required. Delivery requires a real address
  (min length check) + optional `landmark`.
- New fields on every order: `itemsTotal`, `deliveryFee` (₹20 flat on Delivery, 0 on
  Pickup — constant `DELIVERY_FEE` at top of file), `notes` (optional, 300 char cap).
- `paymentStatus`: 'Pending' | 'Paid' | 'Failed' | 'Refunded', independent of order
  `status`. Cash orders auto-settle to Paid when marked Completed; UPI (simulated) stays
  Pending until staff confirms via the new payment endpoint.
- `statusHistory`: array of `{status, at}` appended on every status change — this powers
  the customer-facing tracking timeline.
- New endpoints:
  - `GET /api/orders/track/:id?phone=` — public, requires id + matching phone (prevents
    order-ID guessing/snooping). Returns the order without QR image.
  - `GET /api/orders/lookup/by-phone/:phone` — public, returns last 10 orders for a phone
    number (no login/account system — deliberately kept lightweight per Phase 2 scope).
  - `PATCH /api/orders/:id/payment` — admin only, updates paymentStatus.
- `normalizeOrder()` / `readOrders()` — backfills the 3 pre-Phase-2 orders in
  `data/orders.json` so old records don't break the new UI/endpoints. Safe to leave in
  permanently; it's a no-op once all orders have the new fields.

### backend/routes/reports.js
- Dashboard now also returns `pendingPayments`, `paidRevenue`, `failedPayments`,
  `deliveryOrders`, `pickupOrders`.

## Frontend changes

### frontend/js/store.js (checkout + receipt rewritten)
- Pickup/Delivery toggle in checkout, drives conditional address/landmark fields and a
  live delivery-fee line in the order summary.
- Mandatory phone field with inline red-border validation (`clearFieldErr`/`markFieldErr`)
  — client-side mirror of the server validation, doesn't replace it.
- Notes field (optional).
- Receipt now shows order type, payment status badge, delivery info, notes, and a
  "Track Order" button linking to `track.html?id=...&phone=...`.
- `localStorage.srdc_last_phone` is set after every order to pre-fill the tracking page.

### frontend/track.html + frontend/js/track.js (new)
- Two tabs: "Track by Order ID" (id + phone → visual status timeline, polls every 15s
  while the order is still active) and "My Recent Orders" (phone → list, click to jump
  into tracking).
- Reads `?id=&phone=` from the URL so the receipt's Track button lands pre-filled.

### frontend/admin.html + frontend/js/admin.js
- Orders table: added Type column (with address/landmark/notes shown inline) and a
  separate Payment Status dropdown next to the existing Order Status dropdown.
- Dashboard stat cards: added pending-payment count, confirmed/paid revenue, and a
  pickup/delivery split card.

### frontend/css/style.css
- New sections at the bottom: order-type toggle, field validation states, checkout
  summary box, payment/type badges, and the tracking timeline component. Existing
  design tokens (colors, fonts, radius) reused — no new dependencies.

## Deliberately out of scope for Phase 2
(left for a later phase, per the original roadmap doc)
- Customer accounts/registration/login
- Real payment gateway integration (Razorpay/PhonePe) — UPI is still simulated
- WhatsApp order-update notifications
- Saved addresses / customer profiles

## Known gaps / things to sanity-check on the next pass
- `DELIVERY_FEE` is duplicated as a constant in both `backend/routes/orders.js` and
  `frontend/js/store.js` (kept in sync manually) — fine for now, but if it becomes
  configurable, move it to `shop` config served from `/api/shop` instead.
- The `/orders/lookup/by-phone/:phone` endpoint has no rate limiting — acceptable for a
  small single-shop POC, worth revisiting before a larger public launch.
- No automated test suite; all testing so far was manual via curl (see conversation
  history) — happy path, validation errors, tracking auth, admin status/payment
  updates, and backward compatibility with the 3 original Phase 1 orders all verified
  working.
