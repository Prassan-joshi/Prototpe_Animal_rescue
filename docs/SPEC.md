# Animal Rescue Assistant — Specification & Implementation Blueprint

## 1. System Overview & Core Philosophy
Animal Rescue Assistant is a coordination tool designed to streamline reporting, triage, assignment, and tracking of animal welfare incidents in India.
- **Coordination Tool Only**: Not an emergency hotline, not a veterinary substitute, and never guarantees rescue.
- **Human Decision-Making**: AI components are strictly advisory. Operational assignments and status closures must be confirmed by authorized coordinators and partners.
- **Privacy & Safety First**: Citizen contact details and precise location coordinates are shielded from public view. Public status tracking provides only broad progress indicators without disclosing rescuer identity or reporter details.
- **Design Authenticity**: Pixel-faithful implementation matching existing prototype designs and tokens (`docs/design/`).

---

## 2. Design Tokens & Styling Rules
From pixel measurements of the design prototype screenshots:
```css
:root {
  --bg: #f7f8f5;            /* page background */
  --surface: #ffffff;       /* top bar, cards, inputs, secondary buttons */
  --surface-alt: #fafafa;   /* ticket summary card on confirmation page */
  --ink: #1d2923;          /* headings, labels, body text on light */
  --muted: #68746d;         /* paragraphs, subtitles, captions, small labels */
  --primary: #244d3b;       /* primary buttons, logo dot, eyebrow text, progress done */
  --primary-deep: #193b2d;  /* selected option text, ticket ID, button hover, staff sidebar */
  --primary-tint: #eaf1ed;  /* selected option fill, tip card icon circle */
  --success-tint: #e4f0df;  /* confirmation check badge background */
  --border: #d9e0db;        /* card borders, dividers, top bar border */
  --border-input: #ccd6cf;  /* unselected option/input outline */
  --progress-off: #dce3de;  /* wizard progress inactive segments */
  --on-primary: #ffffff;    /* text on primary buttons */
}
```

### Staff & Status Accents
- **Sidebar**: Background `#193b2d`, text `#e6efe9`, secondary `#b9cdc1`, active item `#244d3b`, logo dot `#9fd3b4`, count badge `#e0a63a`.
- **Table Header**: `#f0f3ef`.
- **Priority Text**: Low `#2f6b4a`, Medium `#8a5a00`, High `#a02a2a` (bold).
- **Awaiting / Flag**: Background `#fdecc8`, text `#5b4710`.
- **Warning / Safety Panel**: Background `#fff7e6`, border `#e6cf9c`, text `#5b4710`.
- **Positive Status**: Background `--success-tint` (`#e4f0df`), text `#1f5a38`.
- **AI Suggestion Panel**: Background `#f3f0fa`, border `#d6cdea`, text `#3b2f5c`, outline `#6b57a8`.
- **Upload Dropzone**: Dashed border `#9fb3a6`.

### Typography
- **Font Stack**: `"Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`.
- **Ticket ID Format**: `TKT-` + 5 digits (e.g. `TKT-61823`). Monospace font (`Consolas, ui-monospace, Menlo, monospace`), bold, `--primary-deep`.
- **Headings**: Extra bold (weight 800), letter-spacing `-0.03em`, line-height `1.05-1.1`, color `--ink`.
- **Fluid scaling**: Hero h1 `clamp(40px, 4vw, 72px)`, Wizard h1 `clamp(30px, 2.4vw, 44px)`.
- **No italics in UI text**.

---

## 3. Real Directory Contacts
The public directory strictly lists the 3 verified contacts in Pune:
1. **Karma Foundation**
   - Area: Aundh, Pune
   - Address: Bungalow No. 1, Jacinta Villa, Ward No. 8, Aundh, Pune 411007 (opposite Sandalwood Society, near Ambedkar Chowk and Medipoint Hospital)
   - Phone: `+91 83909 44337`
   - Type: Rescue organisation
   - Status: Verified
2. **Hope For Paws**
   - Area: Baner / Pashan, Pune
   - Registered Address: M9, Kumar Kubera Bahaar CHS, Baner Pashan Link Road, Pashan, Pune 411021
   - Phone: `9604222666`
   - Email: `hopeforpaws@gmail.com`
   - Type: Rescue organisation
   - Status: Verified
3. **Paws Trust**
   - Area: Bopodi, Pune
   - Phone: `7947416461`
   - Type: Rescue organisation
   - Status: Verified

*Note: In the public directory, no placeholder or internal notes are displayed. Phone numbers are clickable `tel:` links.*

---

## 4. User Roles & Access Control
1. **Citizen / Reporter (Anonymous or Authenticated)**: Can submit rescue reports, receive a ticket ID (`TKT-xxxxx`), track status with ticket ID + tracking token/hash. Cannot view other reports, rescuer identity, or exact private data.
2. **Coordinator**: Accesses incoming queue, performs human triage, sets official urgency, reviews advisory AI suggestions, resolves duplicate flags, assigns verified partners, refers to wildlife/authorities, closes cases with recorded outcome.
3. **Rescue Partner / Volunteer**: Accesses assigned cases only, accepts or declines assignments (decline requires reason), submits progress updates, records case resolution outcome. Cannot access unassigned cases; reporter contact is masked unless authorized.
4. **Administrator**: Manages user accounts and roles, verifies partner directory listings, views immutable audit logs, inspects anonymized aggregate statistics.

---

## 5. Case Status Lifecycle & State Machine
Valid transitions:
- `Submitted` -> `Under Review`
- `Under Review` -> `Verified` | `Referred` | `Closed`
- `Verified` -> `Assigned` | `Referred` | `Closed`
- `Assigned` -> `In Progress` | `Under Review` (if declined) | `Referred` | `Closed`
- `In Progress` -> `Resolved` | `Closed` | `Referred`
- `Referred` -> `Resolved` | `Closed`
- `Resolved` -> (terminal; reopen only to `Under Review` by coordinator with audit note)
- `Closed` -> (terminal; reopen only to `Under Review` by coordinator with audit note)

*Rule: Any closure or resolution requires an outcome category and authorized note.*
*Every status transition writes to `StatusHistory` and records actor, role, timestamp, and note.*

---

## 6. Architecture & Data Model (Prisma + SQLite)
Following Figure 6.1:
- `User`: id, displayName, email, phone, passwordHash, role, status, createdAt
- `RescueReport`: id, caseId (TKT-xxxxx, unique), reporterId?, reporterContact, trackingTokenHash, category, description, locationText, landmark, lat, lng, photoRef, urgencyHints, urgencyLevel (reporter vs official), status, possibleDuplicateOf, idempotencyKey, createdAt, updatedAt
- `Assignment`: id, caseId, partnerId, assignedAt, acceptanceState, declineReason, notes
- `StatusHistory`: id, caseId, oldStatus, newStatus, timestamp, updatedByUserId, role, note
- `Partner`: id, organisationName, type, serviceAreas, capabilities, approvedContacts, verificationStatus, lastVerifiedDate, active
- `Outcome`: caseId (unique), category, closedAt, authorisedNote, referralDetails
- `AuditLog`: id, actorId, action, entityType, entityId, metadata, timestamp
- `AiSuggestion`: id, caseId, type, payload, confidence, provider, humanDecision, decidedBy, createdAt
- `Notification`: id, userId/caseId, channel, event, payload, status, createdAt
