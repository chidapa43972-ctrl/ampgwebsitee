# Security Specification — ALMONDPROGRESS CMS (Firestore)

## 1. Data Invariants

1. **Default-Deny Catch-All**: Every path not explicitly matched is denied for both reads and writes (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin-Only Writes**: All write operations (`create`, `update`, `delete`) across every CMS collection and `/admins/{userId}` require an authenticated user with `request.auth.token.email_verified == true` AND either the bootstrapped admin email (`chidapa43972@gmail.com`) or a matching document in `/admins/$(request.auth.uid)`.
3. **No Self-Assigned Roles**: Regular users cannot create, modify, or delete documents in `/admins/{userId}` to elevate their privileges.
4. **Published-Only Public Reads & Enforced List Queries**: Public visitors may only `get` or `list` CMS documents where `resource.data.status == 'published'`. Draft documents are strictly restricted to `isAdmin()`.
5. **Strict Path ID & Payload Bounds**: Every document ID on single-document operations must match `^[a-zA-Z0-9_\-]+$` (`1..128` chars). Every string and array field has explicit `.size()` ceilings to prevent Denial-of-Wallet attacks.
6. **Anti-Update-Gap & Strict Keys**: Every `create` checks `keys().hasAll(...)` and `keys().hasOnly(...)`; every `update` starts with `isValid[Entity](incoming())`, verifies `affectedKeys().hasOnly(...)`, preserves immutable fields (`id`, `createdAt`), and enforces `updatedAt == request.time` and `updatedBy == request.auth.uid`.
7. **PII Isolation**: Admin emails stored in `/admins/{userId}` are readable only by the matching verified user or an existing admin—never publicly or by arbitrary signed-in users.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Malicious Payload / Operation | Expected Result |
|---|---------------|-------------|-------------------------------|-----------------|
| 1 | Unauthenticated CMS Write | `/cms_news/news-fake` | `create` without auth | `PERMISSION_DENIED` |
| 2 | Unverified Email Spoofing | `/cms_news/news-spoof` | `create` with `email: 'chidapa43972@gmail.com'`, `email_verified: false` | `PERMISSION_DENIED` |
| 3 | Non-Admin Authenticated Write | `/cms_songs/song-hack` | `create` by signed-in non-admin user | `PERMISSION_DENIED` |
| 4 | Self-Assigned Admin Escalation | `/admins/{attackerUid}` | `create` with `{ uid: attackerUid, role: 'admin', ... }` by non-admin | `PERMISSION_DENIED` |
| 5 | Shadow Field Injection (Create) | `/cms_songs/song-shadow` | Admin `create` with extra ghost field `isSuperAdmin: true` | `PERMISSION_DENIED` |
| 6 | Shadow Field Injection (Update) | `/cms_songs/song-shake` | Admin `update` adding ghost field `injected: 'x'` | `PERMISSION_DENIED` |
| 7 | Client-Forged Timestamp | `/cms_news/news-time` | Admin `create` with client timestamp instead of `request.time` | `PERMISSION_DENIED` |
| 8 | Immutable `createdAt` Tampering | `/cms_news/news-1` | Admin `update` modifying `createdAt` or `id` | `PERMISSION_DENIED` |
| 9 | Draft Scraping (Unfiltered List) | `/cms_news` | Public `list` without `where('status', '==', 'published')` | `PERMISSION_DENIED` |
| 10 | Draft Direct Get | `/cms_news/news-draft` | Public `get` on document with `status: 'draft'` | `PERMISSION_DENIED` |
| 11 | ID / Value Poisoning | `/cms_achievements/bad$id!` | Admin `create` with invalid ID characters or >10KB description string | `PERMISSION_DENIED` |
| 12 | PII Blanket Read on `/admins` | `/admins/other-admin-uid` | Non-admin authenticated user `get` or `list` on `/admins` | `PERMISSION_DENIED` |
