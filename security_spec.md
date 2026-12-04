# Security Specification — CivicDesk Firestore Rules

## 1. Data Invariants
1. Unauthenticated users or users with unverified emails (`email_verified != true`) cannot read or write any operational collection (`users`, `citizens`, `requests`).
2. Non-admin users creating their own `users/{userId}` document are restricted to `role == 'pending'` and `active == false`; only the bootstrapped Admin email (`jhaeldumalaon22@gmail.com`) or an active Admin can assign `admin`, `officer`, or `clerk` roles.
3. Users cannot escalate their own `role` or `active` fields on update.
4. Pending or deactivated users (`active == false` or `role == 'pending'`) cannot read, list, create, or modify `citizens` or `requests`.
5. Only `admin` or `officer` roles can transition a service request to `Approved`; `clerk` accounts are blocked from approving requests.
6. Once a service request reaches its terminal `Released` status, further modifications are blocked except by an Admin.
7. Every document ID must match `^[a-zA-Z0-9_\-]+$` and stay within `128` characters.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated read on `/citizens/cit-1` -> PERMISSION_DENIED
2. Unverified email claim spoofing admin email on `/users/u1` -> PERMISSION_DENIED
3. Non-admin user creating `/users/{uid}` with `role: "admin"` -> PERMISSION_DENIED
4. Non-admin user updating own `/users/{uid}` to set `active: true` -> PERMISSION_DENIED
5. Pending user attempting to read `/citizens/cit-1` -> PERMISSION_DENIED
6. Pending user attempting to create `/requests/req-99` -> PERMISSION_DENIED
7. Shadow field injection (`extraAdminFlag: true`) on `/citizens/cit-99` -> PERMISSION_DENIED
8. Oversized string (> 128 chars) document ID on `/citizens/{badId}` -> PERMISSION_DENIED
9. Records Clerk attempting to update `/requests/req-1` `status` to `"Approved"` -> PERMISSION_DENIED
10. Modifying immutable `createdBy` or `referenceNumber` on `/requests/req-1` -> PERMISSION_DENIED
11. Non-admin modifying a terminal `status: "Released"` request -> PERMISSION_DENIED
12. Creating `/requests/req-99` referencing a non-existent `citizenId` -> PERMISSION_DENIED
