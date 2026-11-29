# Architectural & Technical Decisions Log

## Decision 1: Next.js 14 App Router with SQLite & Prisma
- **Context**: Need a self-contained, offline-runnable full-stack web application with zero external API key requirements.
- **Decision**: Next.js App Router (TypeScript) with Tailwind CSS for layout and design fidelity. Prisma ORM with SQLite for instant local zero-config database, easily switchable to PostgreSQL in production.
- **Status**: Approved.

## Decision 2: Authentication Strategy
- **Context**: Need secure role-based access for Coordinators, Rescue Partners, and Administrators, while letting Citizens submit reports anonymously or track them via token.
- **Decision**: NextAuth / Auth.js credentials provider using bcrypt for password hashing, with JWT session strategy to maintain stateless authorization cookies. Role and ownership verified server-side on every API request.
- **Status**: Approved.

## Decision 3: AI Advisory Module Architecture
- **Context**: Advisory assistance without requiring external AI/LLM keys.
- **Decision**: `AiSuggestionProvider` interface with a deterministic rule/keyword based local offline stub. Supports emergency keyword extraction, duplicate text similarity (Levenshtein / word overlap), and animal category suggestions. Pluggable real provider adapter (e.g. Gemini API) via environment variable if configured.
- **Status**: Approved.

## Decision 4: Photo Storage & EXIF Scrubbing
- **Context**: Need local file uploads with strict privacy (EXIF GPS stripping) and validation.
- **Decision**: Local storage in `./uploads` with randomized filenames and access controlled via an authenticated/signed streaming API endpoint (`/api/uploads/:id`). Sharp library used for resizing, format verification, and EXIF metadata stripping.
- **Status**: Approved.
