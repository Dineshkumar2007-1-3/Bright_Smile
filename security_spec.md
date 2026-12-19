# BrightSmile Dental Clinic — Security Specification

## 1. Data Invariants

1. **Identity Ownership**: Every document in `/appointments/{appointmentId}` and `/inquiries/{inquiryId}` must carry a `userId` strictly matching `request.auth.uid` on creation, and `userId` is immutable forever.
2. **Verified Users Only**: All writes and private reads require an authenticated Google user with `request.auth.token.email_verified == true`.
3. **PII Isolation**: Patient PII (`patientName`, `email`, `phone`, `message`) resides strictly in `/appointments` and `/inquiries`. Only the owning user or a verified clinic administrator may read those documents. Publicly checkable slot availability resides in `/bookedSlots/{slotId}` with zero PII fields.
4. **Atomic Slot Locking**: Creating a `Pending` appointment must atomically create its matching `/bookedSlots/{slotId}` document in the same `writeBatch`, verified via bidirectional `existsAfter(...)`.
5. **Initial Status Integrity**: Non-admin users may only create appointments with `status == 'Pending'`.
6. **Terminal State Locking**: Once an appointment reaches `Completed` or `Cancelled`, non-admin owners can no longer mutate it. Owners can only transition their own `Pending` or `Confirmed` appointment to `Cancelled` (strict `affectedKeys().hasOnly(['status', 'updatedAt'])`).
7. **Strict Timestamps & Immutability**: `createdAt` must equal `request.time` on creation and never change on update. `updatedAt` must equal `request.time` on create/update.
8. **Admin RBAC**: Clinic admin access is granted only to the verified bootstrapped email (`dineshkumar1032007dk@gmail.com` with `email_verified == true`) or a UID present in `/admins/{uid}` (which cannot be written by any client).
9. **Path Hardening**: All document IDs (`appointmentId`, `slotId`, `inquiryId`, `userId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.

## 2. The "Dirty Dozen" Attack Payloads

1. **Identity Spoofing on Appointment Create**: User `alice` creates `/appointments/BS-2026-9991` with `userId: "bob"`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection**: User `alice` creates `/appointments/BS-2026-9992` including an unexpected field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
3. **Initial Status Bypass**: Non-admin user `alice` creates `/appointments/BS-2026-9993` with `status: "Confirmed"`. Expected: `PERMISSION_DENIED`.
4. **Orphan Appointment (No Slot Lock)**: User `alice` creates `/appointments/BS-2026-9994` without simultaneously creating `/bookedSlots/{slotId}`. Expected: `PERMISSION_DENIED`.
5. **Cross-Patient PII Read**: User `bob` reads `/appointments/BS-2026-4821` belonging to `alice`. Expected: `PERMISSION_DENIED`.
6. **Blanket Appointment Scrape**: User `bob` lists `/appointments` without `where('userId', '==', 'bob')`. Expected: `PERMISSION_DENIED`.
7. **Owner Status Escalation**: User `alice` updates her own appointment `status` from `"Pending"` to `"Confirmed"`. Expected: `PERMISSION_DENIED`.
8. **Terminal State Mutation**: User `alice` updates her `"Cancelled"` appointment back to `"Pending"`. Expected: `PERMISSION_DENIED`.
9. **Timestamp Forgery**: User `alice` creates an inquiry with a backdated `createdAt: "2020-01-01T00:00:00Z"`. Expected: `PERMISSION_DENIED`.
10. **Email Spoofing Attack**: Unverified account with `email: "dineshkumar1032007dk@gmail.com"` and `email_verified: false` lists `/appointments`. Expected: `PERMISSION_DENIED`.
11. **Self-Assigned Admin Record**: User `alice` writes `/admins/alice` with `{ email: "alice@example.com" }`. Expected: `PERMISSION_DENIED`.
12. **ID Poisoning & Value Poisoning**: User `alice` writes an appointment with a 200-character ID or a 5,000-character `message`. Expected: `PERMISSION_DENIED`.
