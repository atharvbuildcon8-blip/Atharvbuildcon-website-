# Firestore Security Specification — Atharv Buildcon Group

## 1. Data Invariants

1. **Public Catalog Integrity (`/projects/{projectId}`)**: Projects are publicly readable for homepage display, but mutations (`create`, `update`, `delete`) are restricted strictly to verified admins (`atharvbuildcon8@gmail.com` with `email_verified == true` or explicit `admins/{uid}` document).
2. **PII Isolation on Enquiries (`/enquiries/{enquiryId}`)**: Enquiries contain customer PII (`customerName`, `phone`, `email`). Visitors may create enquiries with `status == 'New'` and server timestamps, signed-in buyers may list/read only documents where `ownerUid == request.auth.uid`, and only verified admins can list all enquiries, update `status`, or delete enquiries.
3. **Settings Protection (`/settings/company`)**: Only document ID `company` is accessible via `get`; `list` is prohibited; writes are restricted to verified admins.
4. **No Self-Assigned Admin Roles**: `/admins/{adminId}` denies all client writes (`create`, `update`, `delete`), preventing privilege escalation.
5. **User Profile Ownership (`/users/{userId}`)**: Users with verified Google Sign-In may read and update only their own document without modifying `uid`.
6. **Saved Architectural Layouts (`/savedLayouts/{layoutId}`)**: Authenticated users may create, list, update, and delete only layouts where `ownerUid == request.auth.uid`, bounded to 200KB SVG payloads.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Shadow Field Injection on Enquiry Create**: Adding `{ ..., isAdmin: true }` -> Rejected by `hasOnly(...)` key check.
2. **Status Shortcutting on Enquiry Create**: Submitting `{ ..., status: 'Closed' }` -> Rejected by `incoming().status == 'New'`.
3. **Owner Spoofing on Enquiry Create**: Signed-in user submitting `ownerUid: 'other-uid'` -> Rejected by `incoming().ownerUid == request.auth.uid`.
4. **Blanket Enquiry Scraping (`list`)**: Unauthenticated or non-admin user listing `/enquiries` without `where('ownerUid', '==', uid)` -> Rejected by `allow list`.
5. **ID Poisoning**: Document ID > 128 chars or containing invalid symbols (`../admin`) -> Rejected by `isValidId()`.
6. **Spoofed Unverified Email Admin Attempt**: Token with `email: 'atharvbuildcon8@gmail.com'` and `email_verified: false` -> Rejected by `request.auth.token.email_verified == true`.
7. **Non-Admin Project Creation**: Regular signed-in user attempting `create` on `/projects/p1` -> Rejected by `isAdmin()`.
8. **Enquiry PII Tampering on Update**: Admin or user attempting to alter `email` or `customerName` on `/enquiries/{id}` -> Rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])`.
9. **Client Timestamp Forgery**: Setting `createdAt` to a past/future timestamp instead of `serverTimestamp()` -> Rejected by `incoming().createdAt == request.time`.
10. **Self-Promotion to Admin**: User attempting `setDoc` on `/admins/{uid}` -> Rejected by `allow write: if false`.
11. **Value Poisoning on Project Configuration Array**: Passing non-string or oversized (>10 items) `configurations` array -> Rejected by `isValidProject()`.
12. **Cross-User Saved Layout Deletion**: User A attempting to delete User B's `/savedLayouts/{id}` -> Rejected by `existing().ownerUid == request.auth.uid`.
