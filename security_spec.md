# EUROLYA Security Specification (`security_spec.md`)

## 1. Data Invariants
- Collection `/orders/{orderId}` contains customer PII (`customerEmail`, `phone`, `address`).
- `get` and `list` on `/orders/{orderId}` are strictly restricted to:
  - the verified store admin (`ismailaitahmid479@gmail.com` with `email_verified == true`), OR
  - the verified signed-in customer whose `request.auth.uid == resource.data.ownerUid` (and `ownerUid != ''`).
- Clients creating an order on `/orders/{orderId}` MUST set `status == 'pending'`, `currency == 'EUR'`, `paymentMethod == 'stripe'`, `createdAt == request.time`, `updatedAt == request.time`, and `totalCents == subtotalCents + shippingCents`.
- Clients cannot self-mark an order as `paid`, `shipped`, or `delivered`. Only the verified store admin can transition status.
- All Stripe secret keys (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) remain strictly on the server in `process.env`. Server recalculates product prices and shipping fees from `/src/shared/catalog.ts`.
- Document IDs must pass `isValidId(orderId)` (`^[a-zA-Z0-9_-]+$`, `size <= 128`).
- Default-deny catch-all closes all unlisted paths.

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Guest attempts to read `/orders/{orderId}` containing another customer's PII.
2. Signed-in non-admin user attempts `list` on `/orders` without matching `ownerUid`.
3. Client creates an order with `status: "paid"` directly.
4. Client creates an order with a ghost shadow field `{ isAdmin: true }`.
5. Client creates an order with tampered `totalCents` (`totalCents != subtotalCents + shippingCents`).
6. Client creates an order with `createdAt` spoofed to a past client timestamp.
7. Client creates an order with `ownerUid` set to another user's UID while signed in.
8. Client creates an order with a 2KB poisoned `orderId`.
9. Unverified admin email spoof (`email: "ismailaitahmid479@gmail.com"`, `email_verified: false`).
10. Non-admin customer updates `status` from `"pending"` to `"paid"` or `"shipped"`.
11. Admin attempts update changing immutable fields (`createdAt`, `orderRef`, `ownerUid`).
12. Client creates an order with an oversized `items` array (`size > 20`) or non-EUR currency (`"USD"`).
