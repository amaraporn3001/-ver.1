# Security Specification — Geriatric Ward Equipment Audit

## 1. Data Invariants
1. **Strict Schema & No Shadow Fields**: All documents in `/equipment`, `/loans`, and `/audits` must satisfy `keys().hasAll(...)` and `keys().hasOnly(...)` on create, and `affectedKeys().hasOnly(...)` on update.
2. **Server Timestamps**: `createdAt` and `updatedAt` must equal `request.time`.
3. **Immutable Creation Timestamp**: `createdAt` must never change after document creation.
4. **Terminal State Locking**: Once a `LoanRecord` reaches `status == 'returned'` or an `AuditTask` reaches `completed == true`, subsequent updates are rejected.
5. **String & Path Bounds**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`size() <= 128`), and every string field enforces explicit `size()` limits matching `firebase-blueprint.json`.
6. **Delete Protection**: Client deletes are denied across all collections (`equipment`, `loans`, `audits`) to prevent accidental or malicious data wipe.
