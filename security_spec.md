# Security Specification & Payload-First TDD — Qeshawy Admin CMS & CRM

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are strictly denied (`allow read, write: if false;`).
2. **Verified Admin Gate**: Only a signed-in user with `request.auth.token.email_verified == true` who is either the bootstrapped owner (`nooranwer212@gmail.com`) or listed in `/admins/{uid}` may write `/siteSections/*`, manage `/admins/*`, read/write `/socialSnapshots/*`, or read/list/update/delete `/orders/*` and `/consultLeads/*`.
3. **Public CMS Content Separation**: `/siteSections/{sectionId}` holds strictly public website copy, pricing, media URLs, courses, videos, and social links (zero user PII, zero OAuth secrets/tokens).
4. **PII Isolation (Write-Only Public Intake)**: `/orders/{orderId}` and `/consultLeads/{refId}` contain customer PII (`fullName`, `email`, `phone`, `notes`). Public visitors may ONLY `create` strictly validated documents initialized with `status == 'new'`, `adminNotes == ''`, and `updatedBy == ''`. They can never `get`, `list`, `update`, or `delete` any record.
5. **Path-Field Consistency, Strict Keys & Immutable Audit Fields**: Every document enforces `isValidId()`, `keys().hasAll(...) && keys().hasOnly(...)`, exact ID path binding, strict string `.size()` limits, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), immutable intake fields on update, and `updatedBy == request.auth.uid` on admin updates.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated CMS Write**: Anonymous `setDoc('/siteSections/pricing', ...)` -> DENIED.
2. **Non-Admin Authenticated CMS Write**: Signed-in non-admin user updates `/siteSections/general` -> DENIED.
3. **Unverified Admin Email Spoof**: Token with `email == 'nooranwer212@gmail.com'` and `email_verified == false` writes `/siteSections/general` or lists `/orders` -> DENIED.
4. **Shadow Field Injection on OrderLead**: Visitor creates `/orders/QSH-123456` with extra key `isPaid: true` -> DENIED by `keys().hasOnly(...)`.
5. **Status Forging on Public Order Create**: Visitor creates `/orders/QSH-123456` with `status: 'paid'` -> DENIED (`status == 'new'` required on create).
6. **Admin Notes Forging on Public Consult Create**: Visitor creates `/consultLeads/QSH-CNS-1234` with non-empty `adminNotes` or `updatedBy` -> DENIED.
7. **PII Scraping on Orders/Leads**: Unauthenticated or non-admin runs `getDoc('/orders/QSH-123456')` or `getDocs('/consultLeads')` -> DENIED.
8. **Path-ID Poisoning**: Visitor creates `/orders/../../evil` or ID not matching `^QSH-[0-9A-Za-z-]+$` -> DENIED.
9. **Client-Forged Timestamp**: Visitor creates `/orders/QSH-123456` with backdated `createdAt != request.time` -> DENIED.
10. **Immutable Field Tampering on CRM Update**: Admin modifies `fullName`, `priceUsd`, or `createdAt` during an order status update -> DENIED by `affectedKeys().hasOnly(['status', 'adminNotes', 'updatedAt', 'updatedBy'])`.
11. **Value Poisoning**: Visitor submits `priceUsd: -50` or 3KB `phone` string -> DENIED by range/size guards.
12. **Self-Assigned Admin Escalation**: Regular user creates `/admins/{theirUid}` with `role: 'admin'` -> DENIED.
