# PHASE 3 — UPI Payments & QR Improvements

## Overview
Phase 3 adds real payment tracking infrastructure for UPI (simulated) with:
- **Order QR** → improved structure for better scanning/processing
- **Payment QR** → UPI dynamic QR with amount, merchant, and payment reference
- **Payment Reference** → unique reference per order for verification/reconciliation
- **Payment Verification** → workflow for confirming UPI payments (simulated now, ready for real gateway later)

---

## 1. Order QR Improvements

### Current State (Phase 2)
```
Text: `${order.id} | ${SHOP.name} | ${orderType} | Total: Rs.${total} | ${items}`
```
**Problems**: 
- Text-heavy, hard to parse
- No standard format
- Unclear to customers what it's for

### New Order QR (Phase 3)
**Format**: Compact JSON with order essentials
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

**Why**:
- Machine-readable → easier for staff/third-party tools
- Versioned → future-proof if format changes
- Minimal data → fast scan, reliable
- Reference tied → links to payment verification

**QR Code Config**:
- Error correction: H (30% recovery)
- Margin: 1 module
- Dark color: #2B1B13 (brand)
- Light color: #FFFFFF

---

## 2. UPI Payment QR

### UPI String Format (NPCI Standard)
```
upi://pay?pa=MERCHANT_ID@bank&pn=SHOP_NAME&tn=ORDER%20REFERENCE&tr=TRANSACTION_REF&am=AMOUNT&mcc=5411
```

**Example**:
```
upi://pay?pa=shreeramdabeli@axl&pn=ShreeRamDabeli&tn=Order%20SRD-1001&tr=UP202608271001ABC&am=120&mcc=5411
```

**Fields Explained**:
- `pa`: Payee address (UPI ID) — configured in `.env`
- `pn`: Payee name
- `tn`: Transaction note (order ID)
- `tr`: Transaction reference (for backend matching)
- `am`: Amount in rupees (no decimals, full amount including delivery)
- `mcc`: Merchant category code (5411 = groceries/restaurants)

**Implementation**:
1. Backend generates UPI string when order is created
2. Store `paymentReference` in order (unique ID like `UP202608271001ABC`)
3. Encode UPI string as QR code
4. Frontend displays both QRs on receipt

---

## 3. Payment Reference System

### Payment Reference Format
```
UP{YYMMDD}{OrderCounter}{RandomSuffix}
```

**Example**: `UP202608271001ABC`
- `UP` = UPI prefix
- `20260827` = YYYYMMDD
- `1001` = Order ID suffix (the number from `SRD-1001`)
- `ABC` = 3-char random (a-z, A-Z, 0-9) for uniqueness

### Database Changes

**orders.json** — add new fields:
```javascript
{
  id: "SRD-1001",
  paymentReference: "UP202608271001ABC",  // NEW
  paymentVerified: false,                   // NEW
  upiTransactionId: null,                   // NEW (set by webhook later)
  paymentAttempts: [],                      // NEW (track verification attempts)
  // ... existing fields
}
```

**paymentLog.json** — NEW (for verification workflow)
```javascript
[
  {
    reference: "UP202608271001ABC",
    orderId: "SRD-1001",
    amount: 120,
    status: "Pending",  // Pending → Verified → Confirmed
    qrScanned: true,
    attempts: [
      { method: "manual", at: "2026-08-27T10:15:00Z", result: "pending" },
      { method: "webhook", at: "2026-08-27T10:18:00Z", result: "confirmed" }
    ],
    upiTxnId: null,
    receivedAt: null,
    confirmedAt: null
  }
]
```

---

## 4. Payment Verification Workflow

### Flow Diagram
```
Order Created (UPI chosen)
  ↓
Generate Payment Reference + UPI QR
  ↓
Display QRs on Receipt (Customer scans, pays)
  ↓
Two verification paths (in Phase 3):
  ├─ Path A (Simulated): Staff confirms in admin UI → paymentVerified = true
  └─ Path B (Ready for real): Webhook from UPI gateway (Razorpay/PhonePe) → auto-confirm
  ↓
Order marked Ready only after Payment Verified
  ↓
Delivery/Pickup with verified payment
```

### Backend Endpoints (Phase 3)

#### 1. `POST /api/payments/verify-manual`
**Purpose**: Staff manually confirms a UPI payment (used in simulated mode)

```json
Request:
{
  "orderRef": "UP202608271001ABC",
  "status": "confirmed"  // or "failed"
}

Response:
{
  "order": { ... },
  "payment": {
    "reference": "UP202608271001ABC",
    "status": "Confirmed",
    "verifiedAt": "2026-08-27T10:18:00Z"
  }
}
```

#### 2. `POST /api/payments/webhook`
**Purpose**: Receive UPI payment confirmation from gateway (Razorpay/PhonePe)

```json
Request (example from Razorpay):
{
  "event": "payment.authorized",
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_ABC123",
        "amount": 12000,  // in paise
        "notes": {
          "order_ref": "UP202608271001ABC"
        }
      }
    }
  }
}

Response:
{ "status": "ok" }
```

#### 3. `GET /api/payments/:reference`
**Purpose**: Check payment status by reference

```json
Response:
{
  "reference": "UP202608271001ABC",
  "orderId": "SRD-1001",
  "status": "Confirmed",  // or Pending/Failed
  "amount": 120,
  "verifiedAt": "2026-08-27T10:18:00Z",
  "attempts": [...]
}
```

#### 4. `PATCH /api/orders/:id/verify-payment`
**Purpose**: Frontend polls this; order only transitions to Ready if payment verified

```json
Request:
{ /* empty */ }

Response:
{
  "order": { ... },
  "paymentVerified": true,
  "readyForFulfillment": true
}
```

---

## 5. Frontend Changes

### Receipt Display (store.html/track.html)

**New Receipt Layout**:
```
╔════════════════════════════════════════╗
║       SHREE RAM DABELI CENTER          ║
║  Order: SRD-1001  |  Payment: UP..ABC  ║
╠════════════════════════════════════════╣
║  Items:                    ₹100        ║
║  Delivery:                 ₹20         ║
║  ─────────────────────────────         ║
║  Total:                    ₹120        ║
╠════════════════════════════════════════╣
║                                        ║
║  ┌──────────┐    ┌──────────┐         ║
║  │  Order   │    │ UPI Pay  │         ║
║  │   QR     │    │   QR     │         ║
║  │ Scan @   │    │ Scan &   │         ║
║  │ Counter  │    │ Scan Pay │         ║
║  └──────────┘    └──────────┘         ║
║                                        ║
║  Payment Status: ⏳ Pending...         ║
║  Auto-verify in progress (polls)      ║
║                                        ║
║  [Print Receipt]  [Track Order]        ║
╚════════════════════════════════════════╝
```

**Changes in store.js**:
1. Generate both QRs (`qrOrder` + `qrPayment`)
2. Display side-by-side on receipt
3. Add payment status badge
4. Auto-poll `/api/orders/:id/verify-payment` every 5s while payment pending
5. Disable `Ready for Fulfillment` button if payment still pending

**Changes in admin.js**:
1. Add Payment Reference column in orders table
2. Show two QR codes in order detail modal (Order + Payment)
3. Add "Verify Payment" button for staff to confirm manually (for simulated UPI)
4. Payment status shows real-time verification state
5. Order can't move to Ready/Completed until paymentVerified = true

**Changes in track.js**:
1. Show payment reference on tracking page
2. Display Payment QR code (so customer can still pay if missed)
3. Show payment verification status on timeline

---

## 6. Implementation Tasks

### Backend (`backend/routes/orders.js`)

- [ ] Add `generatePaymentReference()` function
- [ ] Extend `buildReceiptPayload()` to generate UPI QR
- [ ] Store `paymentReference` + `paymentVerified` + `upiTransactionId` on order create
- [ ] Update `normalizeOrder()` to backfill missing payment fields
- [ ] Add `PATCH /orders/:id/verify-payment` (updates `paymentVerified`)

### Backend (New: `backend/routes/payments.js`)

- [ ] Create new router for payment endpoints
- [ ] `POST /verify-manual` — staff confirms UPI payment
- [ ] `POST /webhook` — placeholder for gateway callbacks
- [ ] `GET /:reference` — check payment status
- [ ] Implement `paymentLog` table read/write

### Backend (`backend/seed.js`)

- [ ] Add `SHOP.upiId` (e.g., `shreeramdabeli@axl`)
- [ ] Add `PAYMENT_CONFIG` with reference format rules

### Frontend (`frontend/js/store.js`)

- [ ] Update `buildReceiptPayload()` to show both QRs
- [ ] Add payment status badge (Pending/Verified/Confirmed)
- [ ] Auto-poll `/api/orders/:id/verify-payment` every 5s
- [ ] Show live status update message
- [ ] Disable further actions until payment verified

### Frontend (`frontend/admin.html` + `admin.js`)

- [ ] Add Payment Reference column to orders table
- [ ] Add modal to show both QRs in order detail
- [ ] Add "Verify Payment" button for manual verification
- [ ] Show verification status real-time

### Frontend (`frontend/track.html` + `track.js`)

- [ ] Display payment reference
- [ ] Show Payment QR code (so customer can complete payment if needed)
- [ ] Show payment status on timeline

### Frontend (New: `frontend/css/payments.css`)

- [ ] Styles for QR containers (side-by-side on desktop, stacked on mobile)
- [ ] Payment status badge styles (pending/verified/confirmed/failed)
- [ ] Reference display (monospace font, easy to read)

### Testing

- [ ] Verify order QR encodes correctly
- [ ] Verify UPI QR opens UPI apps on Android
- [ ] Test manual verification workflow
- [ ] Test auto-verification polling
- [ ] Test backward compatibility with Phase 2 orders
- [ ] Test all verification status transitions

---

## 7. Future (Post Phase 3)

- **Razorpay/PhonePe Integration**: Replace simulated webhook with real gateway
- **Webhook Signature Verification**: Validate incoming webhook signatures
- **Payment Reconciliation Report**: Daily/weekly settlement reports
- **Retry Logic**: Auto-retry failed verifications
- **SMS Notifications**: Send payment confirmation via SMS (e.g., using Twilio)
- **Multi-payment**: Support split/partial payments
- **Refund Workflow**: Handle refunds for failed/cancelled orders

---

## Configuration (`.env` additions)

```env
# Phase 3: UPI Payments
SHOP_UPI_ID=shreeramdabeli@axl
PAYMENT_REFERENCE_PREFIX=UP
PAYMENT_VERIFICATION_TIMEOUT=300000  # 5 minutes (ms)
PAYMENT_POLL_INTERVAL=5000            # Frontend polls every 5s
```

---

## Deliverables Checklist

- [ ] Updated `backend/routes/orders.js` with QR improvements & payment reference
- [ ] New `backend/routes/payments.js` with verification endpoints
- [ ] Updated `frontend/js/store.js` with dual QR display & auto-polling
- [ ] Updated `frontend/admin.js` with payment verification UI
- [ ] Updated `frontend/track.js` to show payment details
- [ ] Updated `frontend/css/` with payment-related styles
- [ ] Updated `.env.example` with new config keys
- [ ] Updated `README.md` / `PHASE_3_NOTES.md` with setup & testing instructions
- [ ] All Phase 2 tests still pass (backward compatibility)
- [ ] New payment verification flows tested manually
