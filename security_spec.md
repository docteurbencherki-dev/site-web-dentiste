# Security Specification & Dirty Dozen Audit — OdontoDZ

## 1. Data Invariants
1. **Admin Authority**: Only verified administrators (`request.auth.token.email == 'docteur.bencherki@gmail.com' && request.auth.token.email_verified == true` or existence in `/admins/{uid}` with `email_verified == true`) can create, update, or delete directory listings, sponsored ad campaigns, or read private analytics/submissions.
2. **Public Directory Visibility**: Only `listings` with `status == 'published'` and `ads` with `active == true` are publicly queryable (`allow list`). Draft or archived records are isolated to admins.
3. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` are immutable after document creation. `createdAt == request.time` and `updatedAt == request.time` are strictly enforced.
4. **Partner Submissions Isolation**: Public partner applications (`/submissions/{submissionId}`) must start in `status == 'pending'`, cannot be read or listed by non-admins (protecting applicant phone/email PII), and can only transition status via admin review.
5. **Bounded Arrays & Strings**: Every string enforces `size() <= maxLength`, every array enforces `size() <= MAX` and validates element shape, and document IDs match `^[a-zA-Z0-9_\-]+$`.
6. **Privilege Escalation Guard**: Non-admins cannot create or modify `/admins/{uid}` documents or inject `role` / `verified` flags.

## 2. The "Dirty Dozen" Malicious Payloads
1. **Identity Spoofing on Listing**: Non-admin user attempts `create` on `/listings/fake_1` with `ownerId: "docteur_uid"`. -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `email: "docteur.bencherki@gmail.com"` and `email_verified: false` attempts to write `/ads/ad_1`. -> `PERMISSION_DENIED`.
3. **Ghost Field Injection (Shadow Update)**: Admin or attacker adds unexpected field `isSuperUser: true` to `/listings/sup_1`. -> `PERMISSION_DENIED` (`keys().hasOnly(...)`).
4. **Draft Data Scraping (`allow list` Bypass)**: Unauthenticated client runs `getDocs(collection(db, 'listings'))` without `where('status', '==', 'published')`. -> `PERMISSION_DENIED`.
5. **Inactive Ad Scraping**: Unauthenticated client queries `/ads` without `where('active', '==', true)`. -> `PERMISSION_DENIED`.
6. **Submission Status Shortcutting**: Public attacker submits `/submissions/sub_1` with `status: "approved"`. -> `PERMISSION_DENIED`.
7. **PII Leak on Submissions**: Authenticated non-admin attempts `get` or `list` on `/submissions`. -> `PERMISSION_DENIED`.
8. **Analytics Poisoning**: Attacker posts `/analytics_events/ev_1` with 100KB `targetId` or invalid `eventType: "sql_drop"`. -> `PERMISSION_DENIED`.
9. **Analytics Exfiltration**: Non-admin user attempts `list` on `/analytics_events`. -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Request targets `/listings/invalid..id$$$long_string`. -> `PERMISSION_DENIED` (`isValidId`).
11. **Timestamp Forgery**: Admin client writes `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`. -> `PERMISSION_DENIED` (`createdAt == request.time`).
12. **Self-Admin Escalation**: Authenticated non-admin creates `/admins/{theirUid}` with `role: "super_admin"`. -> `PERMISSION_DENIED`.
