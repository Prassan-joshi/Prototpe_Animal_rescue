# Animal Rescue Assistant: project rules

## What this is
Coordination platform for animal-rescue reports (India). Full spec: docs/SPEC.md.

## Branding rule (strict)
Nothing on the live website, in any page title, meta tag, footer, About page, favicon, or user-visible text may ever say: "CEP", "Community Engineering Project", "CSE-AI&ML", "AI&ML", "B.Tech", "college", "student project", "academic project", or any team/guide/college name. Internal docs (README.md, docs/, code comments, commit messages) may describe it as a project build, but nothing user-facing may. If you need a tagline, use something like "A coordination platform for animal rescue" — never mention its academic origin anywhere a visitor can see.

## Stack
Next.js (App Router) + TypeScript, Tailwind CSS, Prisma + SQLite, Auth.js / NextAuth credentials, Zod, Vitest, Playwright.

## Commands
- `npm run dev` start app
- `npm run lint` / `npm run typecheck`
- `npm test` unit + API tests
- `npm run e2e` Playwright
- `npx prisma migrate dev` / `npm run seed`

## Non-negotiable rules
1. Humans decide; AI is advisory and always labelled "suggestion". No diagnosis, auto-dispatch or auto-close.
2. Validate on client AND server (Zod). Server checks role and ownership on every endpoint.
3. Never expose reporter phone, address or precise location publicly. Strip EXIF from photos.
4. Every status change, assignment, closure and role change writes StatusHistory and/or AuditLog.
5. Status changes go through the single transition map; reject invalid jumps. Closing requires outcome + note.
6. Never claim a report was saved unless the server confirmed it. Submissions are idempotent.
7. No external API keys required. Optional services use interfaces with offline stubs.
8. Secrets only in .env; never commit them.
9. Never invent test results or metrics. Report only what was run.
10. The directory holds only the 3 real contacts supplied by the team (see docs/SPEC.md). Never invent extra contact details; demo cases and demo logins must be clearly labelled DEMO.
11. UI must match the images in docs/design/ (target pages) and the style rules in docs/SPEC.md.

## Workflow
Small commits per feature. Run lint + typecheck + tests before every commit. Keep UI, business logic and data layers separate. Update docs/DECISIONS.md when choosing between alternatives.
