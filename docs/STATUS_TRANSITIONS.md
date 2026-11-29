# Status Transitions & Lifecycle State Machine

## Overview
All report lifecycle modifications are enforced strictly on the server through `src/lib/transitions.ts`. Direct jumps across the state machine are rejected.

---

## State Transition Matrix

| Current Status | Allowed Next Status | Triggering Role | Required Payload / Note |
| :--- | :--- | :--- | :--- |
| `SUBMITTED` | `UNDER_REVIEW` | Coordinator | Initial triage note |
| `UNDER_REVIEW` | `VERIFIED` | Coordinator | Triage verification note |
| `UNDER_REVIEW` | `REFERRED` | Coordinator | Referral authority & reason |
| `UNDER_REVIEW` | `CLOSED` | Coordinator | Outcome category & note |
| `VERIFIED` | `ASSIGNED` | Coordinator | Verified Partner ID, official urgency |
| `VERIFIED` | `REFERRED` | Coordinator | Referral authority & reason |
| `VERIFIED` | `CLOSED` | Coordinator | Outcome category & note |
| `ASSIGNED` | `IN_PROGRESS` | Partner | Accept action |
| `ASSIGNED` | `UNDER_REVIEW` | Partner | Decline action (reason mandatory) |
| `ASSIGNED` | `REFERRED` | Coordinator | Referral handoff |
| `ASSIGNED` | `CLOSED` | Coordinator | Outcome category & note |
| `IN_PROGRESS` | `RESOLVED` | Partner / Coord | Outcome category (positive) & closure note |
| `IN_PROGRESS` | `CLOSED` | Partner / Coord | Outcome category (negative/neutral) & note |
| `IN_PROGRESS` | `REFERRED` | Coordinator | Referral handoff |
| `REFERRED` | `RESOLVED` | Coordinator | Final resolution note |
| `REFERRED` | `CLOSED` | Coordinator | Final closure note |
| `RESOLVED` | `UNDER_REVIEW` | Coordinator | Reopen justification note (Audit logged) |
| `CLOSED` | `UNDER_REVIEW` | Coordinator | Reopen justification note (Audit logged) |

---

## Closure & Outcome Rules
- A status of `RESOLVED` or `CLOSED` **cannot** be saved without:
  1. An authorized outcome category (e.g. *Rescued & Safe*, *Treated On Site*, *Shelter Admitted*, *False Alarm*, *Deceased*).
  2. A closure verification note of at least 5 characters.
- Every status transition automatically writes an entry to `StatusHistory` and records an immutable event in `AuditLog`.
