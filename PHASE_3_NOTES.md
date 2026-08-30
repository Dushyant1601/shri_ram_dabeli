# PHASE 3 — Implementation & Testing Guide

## What Was Built

### Backend Changes

#### 1. **Payment Reference Generation** (`backend/routes/orders.js`)
- New function: `generatePaymentReference(orderNum)`
- Format: `UP{YYMMDD}{OrderNum}{RandomSuffix}`
- Example: `UP202608271001ABC`
- Generated once per order at creation time
- Tied to unique order number for predictable format

#### 2. **Improved Order QR (Machine-Readable)**
- Old format: Plain text string (human-readable but not machine-parseable)
- New format: Compact JSON
  ```json
  {
    "id": "SRD-1001",
    "shop": "SRDC",
    "type": "Order",
    "total": 120,
    "ref": "UP202608271001ABC",
    "v": 1
  }
  ```
- Benefits: Versioned, extensible, easier for third-party systems to parse
- QR Level: H (30% error correction) for reliability

#### 3. **UPI Payment QR (Dynamic)**
- Function: `generateUPIString(order, paymentReference)`
- Standard NPCI format: `upi://pay?pa=...&pn=...&tn=...&tr=...&am=...&mcc=...`
- Encodes: payee UPI ID, shop name, order ID, payment reference, amount, merchant category
- Links to payment verification via reference
- Config: `SHOP_UPI_ID` in `.env` (default: `shreeramdabeli@axl`)

#### 4. **Payment Fields on Orders**
- New fields:
  - `paymentReference` (string): Unique payment tracking ID
  - `paymentVerified` (boolean): Set to true when payment is verified
  - `upiTransactionId` (string): For future gateway integration
- Auto-set for cash orders: `paymentVerified = true` (cash is paid at handover)
- Starts `false` for UPI: awaiting manual staff verification (or webhook later)

#### 5. **Backward Compatibility**
- `normalizeOrder()` function backfills missing Phase 3 fields on old orders
- Old Phase 1/2 orders still render correctly (with empty refs, `paymentVerified = false`)
- No breaking changes

#### 6. **Payment Verification Endpoints** (New)
- `PATCH /orders/:id/verify-payment` — Customer/frontend polls to check if payment verified
  - Returns: `{ paymentVerified: true/false, readyForFulfillment: ... }`
- `POST /orders/:id/verify/:id` — Staff manually confirms UPI payment (admin-only)
  - Body: `{ confirmed: true/false }`
  - Updates: `paymentVerified`, `paymentStatus`

### Frontend Changes

#### 1. **Dual QR Display on Receipt** (`store.js`)
- Shows both Order QR and Payment QR side-by-side (stacked on mobile)
- Order QR: for staff scanning at counter
- Payment QR: for customer to complete UPI payment if needed
- Clear labels: "Order QR / Scan @ counter" vs "UPI Payment / Scan & Pay"
- Fallback to `qrDataUrl` for backward compatibility with old clients

#### 2. **Payment Status Polling** (`store.js`)
- Automatic polling every 5 seconds after order placed (UPI only)
- Displays: "⏳ Awaiting payment confirmation... Auto-checking every 5 seconds"
- On verification: "✅ Payment Confirmed! Order ready for preparation"
- Timeout after 60 polls (5 minutes): "⚠️ Verification timeout — Please contact support"
- Payment ref stored in receipt for customer reference

#### 3. **Admin Order Detail Modal** (`admin.js`)
- Shows both QRs in order detail
- Displays payment reference (full text, copyable)
- Shows payment verification status
- Manual verification buttons: "✅ Confirm Payment" / "❌ Mark Failed" (for UPI orders only, if not yet verified)
- Function: `verifyPaymentAdmin(id, confirmed)` posts to backend

#### 4. **Orders Table Update** (`admin.js` + `admin.html`)
- New column: "Ref (Phase 3)" showing first 8 chars of payment reference
- Full reference visible on hover (title attribute)
- Non-breaking: "—" displayed for old orders without refs

#### 5. **Tracking Page Update** (`track.js`)
- Displays payment reference
- Shows payment verification status (✅ / ❌)
- Shows UPI Payment QR (so customer can still pay if they missed it)
- Payment details integrated into receipt view

#### 6. **Styling** (`style.css`)
- `.qr-section`: Flex container for dual QRs (wraps on mobile)
- `.qr-box`: Individual QR container with dashed border
- `.payment-ref`: Monospace font, easy-to-read reference display
- `.payment-status`: Colored badges (pending/verified/failed)
- Colors reuse existing design tokens (no new dependencies)

### Configuration

**.env additions**:
```env
SHOP_UPI_ID=shreeramdabeli@axl
PAYMENT_VERIFICATION_TIMEOUT=300000  # 5 min (ms)
PAYMENT_POLL_INTERVAL=5000            # 5 sec
```

These can be tweaked per deployment without code changes.

---

## How to Use

### For Customers (Storefront)

1. **Place order** → choose payment method (Cash or UPI)
2. **On receipt** → see both QR codes:
   - Order QR: Screenshot or print for staff
   - Payment QR: Scan with UPI app (PhonePe, Google Pay, etc.) to complete payment
3. **Automatic status** → page shows "Awaiting payment confirmation" with live updates
4. **Payment verified** → status changes to "✅ Payment Confirmed"
5. **Track order** → link on receipt or from home page using order ID + phone

### For Staff (Admin CRM)

1. **Log in** → admin/admin123 (change in .env before production)
2. **Go to Orders tab** → see all orders with payment references
3. **Click "Receipt"** → view full order details + both QRs
4. **For UPI orders without payment verified**:
   - Click "✅ Confirm Payment" when customer has paid (for simulated UPI)
   - Or "❌ Mark Failed" if payment didn't go through
5. **Order status update** → Can move order to Ready/Completed only after payment verified (in real flow — not enforced in Phase 3, but ready for future)

### For Dashboard

- Payment stats card shows: "Payments Awaiting Confirmation" count
- Breakdown of Pending/Paid/Failed/Refunded orders
- Revenue split: Cash vs UPI (ready for integration)

---

## Testing Checklist

### Phase 3 Specific

- [ ] **Order QR Format**: Open an order, check QR encodes valid JSON (scan with QR decoder)
- [ ] **UPI QR Format**: For UPI orders, second QR is valid UPI string (mobile: scan opens UPI app)
- [ ] **Payment Reference**: Generated correctly (UP{DATE}{NUM}{SUFFIX}), visible on receipt + admin
- [ ] **Auto-polling**: Receipt shows "Awaiting..." → after 5 sec shows "Confirmed" (when manually verified)
- [ ] **Manual Verification**: Admin clicks "Confirm" → `paymentVerified` changes to true
- [ ] **Admin QRs**: Order detail modal shows both QRs correctly
- [ ] **Tracking Page**: Shows payment ref + UPI QR (if UPI payment)
- [ ] **Backward Compatibility**: Old Phase 2 orders still render (missing refs, `paymentVerified = false`)
- [ ] **Mobile View**: Dual QRs stack vertically, readable
- [ ] **Polling Timeout**: After 60 polls (5 min), show timeout message
- [ ] **Admin Table**: Payment ref column shows first 8 chars, hover shows full

### Regression (Phase 2 still works)

- [ ] Cash orders: No payment QR shown, `paymentVerified = true`
- [ ] Delivery orders: Address, landmark, delivery fee all work
- [ ] Order type toggle: Pickup vs Delivery
- [ ] Phone validation: Rejects invalid numbers
- [ ] Status updates: Order can move through Pending → Preparing → Ready → Completed
- [ ] Payment status dropdown: Can manually override to Paid/Failed/Refunded
- [ ] Tracking with phone: Requires correct phone number
- [ ] Order history by phone: Shows last 10 orders

### Integration (Ready for Next Phases)

- [ ] UPI QR opens payment app on Android (simulate with QR scanner)
- [ ] Payment reference unique across orders
- [ ] `paymentVerified` blocks order fulfillment (ready for business logic)
- [ ] Webhook endpoint exists (`POST /payments/webhook`) — stub returns 200 OK
- [ ] `upiTransactionId` field ready for gateway responses

---

## Setup & Run

```bash
cd backend
npm install
npm run dev   # Server on http://localhost:4000
```

Backend serves frontend + API. Visit:
- **Storefront**: http://localhost:4000
- **Admin**: http://localhost:4000/admin.html
- **Tracking**: http://localhost:4000/track.html

### Create Test Orders via cURL

**Cash Order (Pickup)**:
```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"id": "dabeli-classic", "qty": 1}],
    "customerName": "Rajesh",
    "phone": "9876543210",
    "orderType": "Pickup",
    "paymentMethod": "Cash on Pickup/Delivery"
  }'
```

**UPI Order (Delivery)**:
```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"id": "dabeli-cheese", "qty": 2}, {"id": "lassi", "qty": 1}],
    "customerName": "Priya",
    "phone": "9123456789",
    "orderType": "Delivery",
    "address": "123 Main St, Apt 4B, Gwalior",
    "landmark": "Near Indore Hospital",
    "notes": "Extra spicy, no onions",
    "paymentMethod": "UPI (Simulated)"
  }'
```

Response includes `qrOrder` and `qrPayment` (data URLs of QR codes).

### Manual Payment Verification (Admin)

```bash
# Verify payment (staff confirms it)
curl -X POST http://localhost:4000/api/orders/SRD-1001/verify/SRD-1001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{"confirmed": true}'
```

---

## Key Differences from Phase 2

| Aspect | Phase 2 | Phase 3 |
|--------|---------|---------|
| Order QR | Text (human-readable) | JSON (machine-readable) |
| Payment QR | None | UPI standard format |
| Payment Ref | None | Unique per order |
| Payment Verified | Not tracked | Tracked; auto-true for cash |
| Admin UI | Manual payment status only | + manual verification button |
| Polling | None | Auto-poll for UPI orders |
| Tracking Page | Basic | Shows payment ref + UPI QR |

---

## Future (Phase 4+)

- **Real UPI Gateway**: Replace simulated UPI with Razorpay/PhonePe
  - `POST /api/payments/webhook` will receive real payment confirmations
  - Auto-verify orders (no manual button needed)
  - Full payment reconciliation
- **Order Fulfillment Logic**: Enforce `paymentVerified = true` before Ready status
- **SMS Notifications**: Send payment confirmation to customer
- **Refund Workflow**: Handle refunds via payment status updates
- **Multi-payment**: Split payments, partial refunds
- **Payment Analytics**: Daily/weekly settlement reports

---

## Files Modified

### Backend
- `backend/routes/orders.js` — QR generation, payment fields, verification endpoints
- `backend/seed.js` — Added `SHOP.code`, UPI config ready
- `backend/.env` / `.env.example` — UPI configuration

### Frontend
- `frontend/js/store.js` — Dual QR display, auto-polling
- `frontend/js/admin.js` — Order detail modal, payment verification
- `frontend/js/track.js` — Payment ref + UPI QR on tracking
- `frontend/admin.html` — Table column header
- `frontend/css/style.css` — New QR section + payment status styles

### New Files
- `PHASE_3_PLAN.md` — Detailed Phase 3 roadmap
- `PHASE_3_NOTES.md` — This file

---

## Troubleshooting

**QRs not showing?**
- Check browser console for errors
- Verify `qrcode` npm package installed (`npm list qrcode`)
- Ensure `SHOP_UPI_ID` set in `.env`

**Payment verification not working?**
- Check admin logged in (JWT token in localStorage)
- Verify order exists: `GET /api/orders/:id`
- Try manual verification endpoint with curl above

**Old orders showing wrong fields?**
- Normalizer will backfill on first read
- If still broken, check `data/orders.json` format

**Polling not starting?**
- Only runs for UPI orders (check `paymentMethod`)
- Max 60 polls × 5 sec = 5 min timeout by design
- Check browser console for API errors

---

## What's Ready for Production

✅ Order QR format (versioned, future-proof)
✅ UPI QR generation (NPCI standard)
✅ Payment reference system (unique, trackable)
✅ Manual verification workflow (works)
✅ Backward compatibility (Phase 2 orders unaffected)
✅ UI/UX (clear labels, responsive)

⚠️ **Still Simulated**: Actual UPI payment processing (Phase 4)
⚠️ **Stub**: Webhook endpoint (ready for integration)
⚠️ **Optional**: Enforce payment verification before fulfillment (business logic)

---

## Configuration Reference

```env
# Payment
SHOP_UPI_ID=shreeramdabeli@axl          # UPI ID for QR encoding
PAYMENT_VERIFICATION_TIMEOUT=300000     # 5 min (ms)
PAYMENT_POLL_INTERVAL=5000              # Frontend polls every 5 sec

# Keep from Phase 2
PORT=4000
JWT_SECRET=change_this...
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

---

## Questions?

Refer to `PHASE_3_PLAN.md` for detailed architecture & rationale.
