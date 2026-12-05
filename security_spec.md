# Rosette Bazaar — Firestore Security Specification

## 1. Data Invariants

1. **Public Catalog vs. Privileged Writes**: `categories`, `products`, `kids_quizzes`, `kids_badges`, and `kids_missions` contain non-PII catalog/educational content and are readable by storefront visitors, while mutations (`create`, `update`, `delete`) require a verified admin (`isAdmin()`).
2. **Order Ownership & PII Isolation**: `orders` contain PII (`customer_email`, `shipping_country`) and MUST only be readable (`get` and `list`) by the owning verified user (`resource.data.userId == request.auth.uid`) or a verified admin. Users can only create orders with `userId == request.auth.uid`.
3. **Atomic Impact Ledger Integrity**: Every `impact_ledger` entry created by a customer MUST be written in the same atomic batch as its parent `orders/{orderId}` document, enforced via `existsAfter` and `getAfter` ownership verification, and contains zero PII.
4. **Server Timestamp Integrity**: `createdAt` on creates and `updatedAt` on creates/updates MUST equal `request.time`; `createdAt` and `userId` are immutable after creation.
5. **Admin Verification**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped runtime admin email (`banheruka@gmail.com`) or an existing `/admins/{uid}` document.
6. **Strict Schema & ID Hardening**: All document IDs match `^[a-zA-Z0-9_-]{1,128}$`, every string enforces `.size()` bounds, arrays enforce `.size() <= MAX` bounds, and `keys().hasAll(...)` + `keys().hasOnly(...)` block shadow/ghost fields.
7. **Newsletter Subscriber PII Isolation**: `/subscribers/{subscriberId}` allows validated email creates (`email` format + `createdAt == request.time`), forbids client updates, and restricts `get`/`list`/`delete` strictly to verified admins.
8. **Verified Order Reviews & Non-PII Guarantees**: `/reviews/{reviewId}` requires a verified signed-in user whose `uid` matches both `incoming().userId` and the owning parent `orders/{orderId}` document via `get()`. Reviews contain zero PII (`authorName` display label only, no email), enforce `1..5` integer ratings, `<= 1000` char comments, server timestamps, and restrict updates/deletes to the owner or admin.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Target Collection | Attack Vector | Expected Result |
|---|---|---|---|
| 1 | `products/p1` | Unauthenticated `create` of product | `PERMISSION_DENIED` |
| 2 | `products/p1` | Authenticated non-admin `update` of `price_thb` to `0` | `PERMISSION_DENIED` |
| 3 | `products/p1` | Admin `create` with shadow field `isVerified: true` | `PERMISSION_DENIED` |
| 4 | `products/<1500-char-id>` | Resource poisoning via oversized document ID | `PERMISSION_DENIED` |
| 5 | `orders/o1` | Customer `create` with `userId` set to another user's UID (identity spoofing) | `PERMISSION_DENIED` |
| 6 | `orders/o1` | Customer `create` with `email_verified: false` (spoofed unverified account) | `PERMISSION_DENIED` |
| 7 | `orders/o1` | Non-owner authenticated `get` of another customer's order (PII leak) | `PERMISSION_DENIED` |
| 8 | `orders` | Non-admin `list` without `where('userId', '==', uid)` filter | `PERMISSION_DENIED` |
| 9 | `orders/o1` | Customer `update` changing `status` to `'fulfilled'` or altering `total_thb` | `PERMISSION_DENIED` |
| 10 | `orders/o1` | Client `create` with backdated `createdAt` instead of `serverTimestamp()` | `PERMISSION_DENIED` |
| 11 | `impact_ledger/imp1` | Orphaned `create` pointing to non-existent `orderId` | `PERMISSION_DENIED` |
| 12 | `admins/attackerUid` | Self-privilege escalation `create` by non-admin user | `PERMISSION_DENIED` |
| 13 | `subscribers` | Non-admin `list` or `get` attempting to harvest subscriber emails | `PERMISSION_DENIED` |
| 14 | `subscribers/sub1` | Malformed email or shadow field injection on newsletter signup | `PERMISSION_DENIED` |
| 15 | `reviews/rev1` | Spoofing a review for another user's `orderId` or rating outside `1..5` | `PERMISSION_DENIED` |
| 16 | `reviews/rev1` | Non-owner `update` or `delete` of another customer's review | `PERMISSION_DENIED` |
