# Animal Rescue Assistant

> A coordination platform for animal-rescue reports in India.

Animal Rescue Assistant is a full-stack coordination platform that lets citizens report animals in need, lets coordinators verify, prioritize and assign cases, and lets verified rescue partners update field progress. 

**Core Principle**: It is a **coordination tool only** — not an emergency service, not a veterinary substitute, and never guarantees rescue. Humans make all operational decisions; AI is advisory only.

---

## 1. Architecture

```mermaid
flowchart TD
    User["Citizen / Reporter"] -->|Submits Report / Tracks Ticket| WebUI["Web Interface (Next.js 14)"]
    WebUI --> AppAPI["Application API (REST / Zod)"]
    
    subgraph AppLayer["Application Layer"]
        Validation["Zod Schema Validation"]
        Auth["Authentication & Role-Based Access"]
        Transitions["State Machine & Transitions"]
        Audit["Immutable Audit Logging"]
    end
    
    AppAPI --> AppLayer
    
    subgraph Storage["Database & Assets"]
        PrismaDB[("SQLite Database via Prisma")]
        LocalUploads["Local Uploads (EXIF Stripped)"]
    end
    
    AppLayer --> Storage
    
    subgraph Integrations["Advisory Services (Offline Stubs)"]
        AI["AiSuggestionProvider (Rule-based / Pluggable)"]
        Notify["NotificationService (Outbox / Stubs)"]
    end
    
    AppLayer -.-> Integrations
```

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ RESCUE_REPORT : reports
    USER ||--o| PARTNER : belongs_to
    RESCUE_REPORT ||--o{ STATUS_HISTORY : tracks
    RESCUE_REPORT ||--o{ ASSIGNMENT : assigns
    RESCUE_REPORT ||--o| OUTCOME : concludes
    RESCUE_REPORT ||--o{ AI_SUGGESTION : generates
    PARTNER ||--o{ ASSIGNMENT : receives
    
    USER {
        string id PK
        string displayName
        string email UK
        string role
        string status
    }
    
    RESCUE_REPORT {
        string id PK
        string caseId UK "TKT-XXXXX"
        string category
        string description
        string locationText
        string urgencyLevel
        string officialUrgency
        string status
        string possibleDuplicateOf
        string idempotencyKey UK
    }
    
    PARTNER {
        string id PK
        string organisationName
        string serviceAreas
        string verificationStatus
        string availabilityStatus
    }
    
    ASSIGNMENT {
        string id PK
        string caseId FK
        string partnerId FK
        string acceptanceState
        string declineReason
    }
    
    STATUS_HISTORY {
        string id PK
        string caseId FK
        string oldStatus
        string newStatus
        datetime timestamp
    }
    
    OUTCOME {
        string id PK
        string caseId FK
        string category
        string authorisedNote
    }
```

---

## 3. Quick Start (Run in under 5 minutes)

### Prerequisites
- Node.js 18+ (tested on Node.js 20 & 26)
- Zero external API keys required! Fully runnable offline.

### Installation & Run
```bash
# 1. Clone repository & install dependencies
git clone <repo_url>
cd Prototpe_Animal_rescue
npm install

# 2. Push schema and seed demo database
npx prisma db push
npm run seed

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 4. Demo Login Accounts

| Role | Email | Password | Organization / Notes |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@animalrescue.local` | `AdminPass123!` | Full oversight, partner verification & audit logs |
| **Lead Coordinator** | `coordinator1@animalrescue.local` | `CoordPass123!` | Rohan Shinde (triage queue, assign, close) |
| **Triage Coordinator**| `coordinator2@animalrescue.local` | `CoordPass123!` | Ananya Deshmukh (duplicate resolution, referrals) |
| **Partner (Karma)** | `karma@animalrescue.local` | `PartnerPass123!` | Karma Foundation (Aundh, Pune) |
| **Partner (Hope)** | `hopeforpaws@animalrescue.local` | `PartnerPass123!` | Hope For Paws (Baner/Pashan, Pune) |
| **Partner (Paws)** | `pawstrust@animalrescue.local` | `PartnerPass123!` | Paws Trust (Bopodi, Pune) |

*Tip: The `/login` page includes 1-click quick-fill buttons for all demo accounts.*

---

## 5. Verified Directory Contacts (Pune)
The public directory strictly lists the 3 verified contacts in Pune:
1. **Karma Foundation** — Aundh, Pune. Bungalow No. 1, Jacinta Villa, Ward No. 8, Aundh, Pune 411007. Tel: `+91 83909 44337`.
2. **Hope For Paws** — Baner / Pashan, Pune. M9, Kumar Kubera Bahaar CHS, Baner Pashan Link Road, Pashan, Pune 411021. Tel: `9604222666`. Email: `hopeforpaws@gmail.com`.
3. **Paws Trust** — Bopodi, Pune. Tel: `7947416461`.

---

## 6. Verification & Test Commands

```bash
# Run unit & integration test suite (Vitest)
npm test

# Run TypeScript typechecking
npm run typecheck

# Run linter
npm run lint
```

Real execution results are documented in `TEST_REPORT.md` (18/18 tests passing).

---

## 7. Swapping Offline Stubs with Production Services

- **AI Provider**: Implements `AiSuggestionProvider` (`src/lib/ai-provider.ts`). Set `GEMINI_API_KEY` in `.env` to plug in Gemini API image classification and natural language extraction.
- **SMS / Notifications**: Implements `NotificationService` (`src/lib/notifications.ts`). Plug in Twilio, Fast2SMS, or AWS SES by implementing the `send()` method.
- **Database**: The Prisma schema (`prisma/schema.prisma`) is 100% PostgreSQL-compatible. Change `provider = "sqlite"` to `provider = "postgresql"` and update `DATABASE_URL`.
