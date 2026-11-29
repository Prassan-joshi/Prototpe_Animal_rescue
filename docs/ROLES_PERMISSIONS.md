# Roles & Permissions Matrix

All endpoints verify identity and authorization server-side through `src/lib/permissions.ts`. Client-provided roles or case IDs are never trusted.

---

## Role Permissions Table

| Capability / Endpoint | Citizen (Public) | Coordinator | Rescue Partner | System Admin |
| :--- | :---: | :---: | :---: | :---: |
| **Submit Rescue Report** (`POST /api/reports`) | Yes | Yes | Yes | Yes |
| **Track Public Ticket** (`GET /api/track/:caseId`) | Yes (Masked) | Yes | Yes | Yes |
| **View Verified Directory** (`GET /api/directory`) | Yes | Yes | Yes | Yes |
| **View Incoming Queue** (`GET /api/cases`) | No | Yes | No | Yes |
| **View Case Details** (`GET /api/cases/:id`) | No | Full Details | Assigned Only (Masked) | Full Details |
| **Reveal Citizen Contact** | No | Yes | No | Yes |
| **Set Official Urgency** | No | Yes | No | Yes |
| **Assign Partner** (`POST /api/cases/:id/assign`) | No | Yes | No | Yes |
| **Accept/Decline Assignment** | No | No | Assigned Only | No |
| **Log Field Progress** | No | Yes | Assigned Only | Yes |
| **Refer to Authority** | No | Yes | No | Yes |
| **Close Case with Outcome** | No | Yes | Assigned Only | Yes |
| **Resolve Duplicates** | No | Yes | No | Yes |
| **Verify Partners** (`PATCH /api/admin/partners/:id`) | No | No | No | Yes |
| **View Immutable Audit Logs** | No | No | No | Yes |
| **Manage User Roles** | No | No | No | Yes |
