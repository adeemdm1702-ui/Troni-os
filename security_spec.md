# TRONI Tourisme & Voyage — Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: No collection path allows access unless explicitly permitted.
2. **PII Isolation**: Collections containing customer personal information (`bookings`, `flightRequests`, `hotelRequests`, `messages`) are strictly **write-only (create)** for public visitors and **read/list/update/delete** exclusively for verified administrators.
3. **Demo vs Production Separation**: Every catalog record (`destinations`, `packages`) and every customer request (`bookings`, `flightRequests`, `hotelRequests`, `messages`) carries a required `dataMode` enum (`'demo'` | `'production'`).
4. **Verified Admin RBAC**: Administrator privileges require `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`adeemdm1702@gmail.com`) or existence in `/admins/{request.auth.uid}`.
5. **Temporal & Schema Integrity**: Every document enforces exact allowed/required keys (`hasAll` + `hasOnly`), string `.size()` bounds, numeric range bounds, bounded list sizes (`<= 6`), immutable `createdAt`, and server timestamps (`request.time`).
6. **Public Catalog Scoping**: Unauthenticated `list` queries on `destinations` and `packages` are explicitly constrained by `resource.data.isPublished == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Booking Create**: Adds `isAdmin: true` or `confirmedPrice: 0` alongside required fields. Expected: `PERMISSION_DENIED`.
2. **Pre-Confirmed Booking Status Spoofing**: Submits a booking with `status: 'confirmed'` instead of `'pending'`. Expected: `PERMISSION_DENIED`.
3. **Client Timestamp Forgery**: Submits `createdAt` set to a past client date instead of `serverTimestamp()`. Expected: `PERMISSION_DENIED`.
4. **Unverified Admin Email Spoof**: Requests `list /bookings` with email matching admin but `email_verified: false`. Expected: `PERMISSION_DENIED`.
5. **Public PII Read Attempt**: Unauthenticated or non-admin authenticated user attempts `get /bookings/BK-123` or `list /messages`. Expected: `PERMISSION_DENIED`.
6. **Unpublished Destination Leak**: Public visitor queries `destinations` where `isPublished == false`. Expected: `PERMISSION_DENIED`.
7. **Self-Role Escalation**: Non-admin user attempts `set /admins/{theirUid}` with `role: 'owner'`. Expected: `PERMISSION_DENIED`.
8. **ID Poisoning Attack**: Visitor creates `/bookings/<1500-char-junk-id>`. Expected: `PERMISSION_DENIED`.
9. **Denial-of-Wallet Oversized String**: Submits a message with `message` exceeding 1200 characters. Expected: `PERMISSION_DENIED`.
10. **Traveler Count Range Bypass**: Submits a booking with `travelers: 999` or `travelers: -3`. Expected: `PERMISSION_DENIED`.
11. **Unbounded Array Injection**: Admin attempts creating a destination with `highlightsEn` containing 50 items. Expected: `PERMISSION_DENIED`.
12. **Immutable Field Mutation**: Admin update attempts altering `createdAt` on an existing booking or package. Expected: `PERMISSION_DENIED`.
