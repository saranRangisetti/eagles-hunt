# Resume Editor — V1 Design

- **Date:** 2026-04-25
- **Status:** Approved (pending final spec review)
- **Sub-project:** 1 of 3 (Resume Editor → Browser Extension → Job Board)

---

## 1. Context

The broader product is a Jobright-style platform with three subsystems: a job listings/aggregation site, a resume builder, and a browser extension that auto-fills job application forms from a stored resume. Each subsystem is a real engineering project on its own, so the work is decomposed into three sub-projects built in this order:

1. **Resume Editor** *(this spec)* — the foundation. Defines the structured resume schema that the other two subsystems consume.
2. **Browser Extension** — auto-fills job application forms (Greenhouse, Lever, Workday) from a user's stored resume.
3. **Job Board** — job aggregation, search, and recommendations.

Building the resume editor first means the other two have a stable schema to plug into and real data to work with.

## 2. V1 Scope

In scope for V1:

- Sign up / log in (email + password, plus Google OAuth via Supabase Auth).
- Upload an existing resume PDF or DOCX → auto-parse into structured fields → land in the editor.
- Form-based editor for: contact info, summary, work experience, education, skills, projects, certifications, links.
- Two visual templates: **Modern** (single-column minimalist) and **Classic** (two-column ATS-friendly).
- Live preview that exactly matches the exported PDF.
- Export to PDF (US Letter, downloadable from a signed URL).
- Multiple resumes per user with one marked default.

Explicitly **out** of V1 (deferred):

- AI resume tailoring against a job description.
- Multiple version history / snapshots.
- Cover letter generator.
- Public shareable links (`/r/abc123`).
- ATS scoring / feedback.
- Custom user-defined sections.
- Mobile-native apps.
- LinkedIn import via OAuth.
- Payments / monetization.

## 3. Tech Stack

The user requested the most advanced practical stack. Choices are tiered from non-negotiable foundations to launch-time additions.

### Frontend (`apps/web`)

| Concern | Choice |
|---|---|
| Language | TypeScript (strict mode) |
| Framework | React 19 |
| Bundler | Vite 5 |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui + Radix primitives |
| Routing | TanStack Router (file-based, type-safe) |
| Server state | TanStack Query |
| Client state | Zustand (only when needed) |
| Forms | React Hook Form + Zod resolver |
| Animation | Framer Motion |
| API client | tRPC v11 |

### Backend (`apps/api`)

| Concern | Choice |
|---|---|
| Runtime | Node.js 20 LTS |
| Language | TypeScript (strict mode) |
| Framework | Fastify |
| API style | tRPC v11 |
| ORM | Drizzle ORM |
| Validation | Zod |
| Logging | Pino |
| Auth | Supabase Auth (verified server-side via JWT against Supabase JWKS) |
| PDF render | Puppeteer + bundled Chromium |
| Email | Resend (transactional) |
| Payments | Stripe (deferred to monetization phase) |

### Database & Infrastructure

| Concern | Choice |
|---|---|
| Database | Supabase Postgres |
| File storage | Supabase Storage |
| Frontend hosting | Vercel |
| Backend hosting | Railway (long-running container) |
| DNS / CDN | Cloudflare |
| Container | Docker (multi-stage) |

### Code organization

| Concern | Choice |
|---|---|
| Package manager | pnpm |
| Monorepo | Turborepo |
| Layout | `apps/web`, `apps/api`, `apps/extension`, `apps/jobboard`, `packages/schema`, `packages/templates`, `packages/ui`, `packages/config` |

### Quality, DX, observability

| Concern | Choice |
|---|---|
| Linter / formatter | Biome |
| Pre-commit | Lefthook |
| Unit tests | Vitest |
| E2E tests | Playwright |
| Error tracking | Sentry |
| Analytics + feature flags | PostHog |
| Uptime | BetterStack |
| CI/CD | GitHub Actions + Vercel/Railway auto-deploy |
| Secrets | Vercel/Railway env UIs (Doppler if it grows unwieldy) |

### Intentionally rejected

- **Next.js** — conflicts with the React-SPA + separate-API split.
- **GraphQL** — tRPC delivers the same end-to-end type safety with one-tenth the setup.
- **Redux** — TanStack Query + Zustand cover this with less code.
- **Bun runtime** — Puppeteer compatibility is still risky.
- **Kubernetes, gRPC, Kafka, microservices, event sourcing** — not justified by the problem.

## 4. System Architecture

```
┌─────────────────────────────────────────────────────┐
│  apps/web — React 19 + Vite + TypeScript            │
│  - TanStack Router, TanStack Query                  │  →  Vercel
│  - shadcn/ui + Tailwind v4                          │
│  - React Hook Form + Zod                            │
│  - tRPC client (typed end-to-end)                   │
└──────────────────────────┬──────────────────────────┘
                           │  HTTPS, JWT in Authorization header
                           │  tRPC over HTTP
                           ▼
┌─────────────────────────────────────────────────────┐
│  apps/api — Fastify + tRPC + TypeScript             │
│  - resume / import / export / profile routers       │  →  Railway
│  - Drizzle ORM → Supabase Postgres                  │      (Docker container)
│  - Verifies Supabase JWT, enforces RLS              │
│  - Pino structured logs → Sentry                    │
└────────┬────────────────────────────┬───────────────┘
         │                            │
         ▼                            ▼
┌──────────────────────┐   ┌──────────────────────────┐
│  Supabase            │   │  Headless Chromium       │
│  - Auth (JWT, OAuth) │   │  (Puppeteer in-process,  │
│  - Postgres + RLS    │   │   single shared browser) │
│  - Storage (PDFs)    │   │                          │
└──────────────────────┘   └──────────────────────────┘

shared:  packages/schema     (Zod schemas, TS types)
         packages/templates  (resume React components + prebuilt CSS)
         packages/ui         (shadcn components)
         packages/config     (tsconfig, biome, lefthook)
```

**Architectural decisions:**

- **React SPA, not server-rendered.** A resume editor is a long-lived client-state app behind login; SSR adds complexity for no SEO benefit.
- **Node API is its own service, not Supabase Edge Functions.** Edge functions can't run Chromium.
- **JWT-based auth, no server-side session store.** Frontend gets a Supabase session JWT on login, sends it as `Authorization: Bearer`, API verifies against Supabase JWKS.
- **Puppeteer lives inside the Node API process for V1.** Splitting into a dedicated `pdf-render` microservice is a 1-day refactor when warranted.
- **No Redis or job queue in V1.** Parse and export both finish in <5s; synchronous request/response is sufficient.

## 5. Data Model

Hybrid relational metadata + JSONB content. Three custom tables on top of Supabase's `auth.users`.

### Tables

```
auth.users                  (managed by Supabase Auth)

public.profiles
  - user_id      uuid PK, FK → auth.users.id
  - display_name text
  - created_at   timestamptz
  - updated_at   timestamptz

public.resumes
  - id           uuid PK
  - user_id      uuid FK → auth.users.id  NOT NULL
  - title        text
  - template     text   ('modern' | 'classic')
  - content      jsonb  ← structured ResumeContent
  - is_default   boolean
  - created_at   timestamptz
  - updated_at   timestamptz
  index: (user_id, updated_at DESC)

public.import_jobs
  - id            uuid PK
  - user_id       uuid FK
  - storage_path  text   (Supabase Storage object key)
  - status        text   ('pending' | 'parsing' | 'done' | 'failed')
  - resume_id     uuid FK → resumes.id  (set on success)
  - error         text
  - metadata      jsonb  (per-section confidence flags)
  - created_at    timestamptz
```

### `resumes.content` JSONB shape (Zod schema in `packages/schema`)

```ts
ResumeContent = {
  contact: {
    fullName: string;
    email: string;
    phone?: string;
    location?: string;
    links: { label: string; url: string }[];
  };
  summary?: string;
  experience: {
    id: string;            // nanoid
    company: string;
    title: string;
    location?: string;
    startDate: string;     // "YYYY-MM"
    endDate: string | null; // null = present
    bullets: string[];
  }[];
  education: {
    id: string;
    school: string;
    degree: string;
    field?: string;
    startDate: string;
    endDate: string | null;
    gpa?: string;
  }[];
  skills: string[];
  projects: {
    id: string;
    name: string;
    description: string;
    url?: string;
    bullets: string[];
  }[];
  certifications: {
    id: string;
    name: string;
    issuer: string;
    date: string;
  }[];
};
```

The Zod definition is the single source of truth. Imported by the React form (validation), tRPC routers (input parsing), and Drizzle (JSONB column type).

### Row Level Security

Every public table has RLS enabled with a single policy template:

```sql
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users access own resumes"
ON resumes
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

Same pattern for `profiles` and `import_jobs`. RLS is defense-in-depth — even if the API has a bug and forgets to filter by user_id, the database refuses to leak data.

## 6. API Surface (tRPC routers)

One Fastify server hosting one tRPC root router. Every procedure is protected; middleware verifies the Supabase JWT and populates `ctx.userId`.

```
appRouter
├── profile
│   ├── get             query   ()                         → Profile
│   └── update          mutation({ displayName })          → Profile
│
├── resume
│   ├── list            query   ()                         → ResumeMetadata[]
│   ├── getById         query   ({ id })                   → Resume
│   ├── create          mutation({ title?, template? })    → Resume
│   ├── update          mutation({ id, content,
│   │                              title?, template? })    → Resume
│   ├── duplicate       mutation({ id, newTitle })         → Resume
│   ├── delete          mutation({ id })                   → { ok }
│   └── setDefault      mutation({ id })                   → Resume
│
├── import
│   ├── requestUploadUrl  mutation({ filename, mimeType }) → { uploadUrl, storagePath }
│   └── parse             mutation({ storagePath,
│                                    title? })             → Resume    // sync, <5s
│
└── export
    └── generatePdf     mutation({ resumeId })             → { downloadUrl }   // 5-min TTL
```

### Design notes

- **Direct-to-storage uploads.** `requestUploadUrl` returns a Supabase signed PUT URL; the browser uploads binary directly. The API never streams binary through tRPC.
- **Synchronous parsing for V1.** With heuristic parsing in <5s, no queue is needed. If LLM parsing is added later, this becomes async with `import.getStatus`.
- **`export.generatePdf` returns a signed URL,** not a streamed PDF. Decouples render from download, enables retry, avoids long-held connections.
- **`resume.list` returns metadata only** (id, title, template, updated_at, is_default). Full JSONB content is fetched lazily by `getById`.
- **`resume.duplicate` is first-class** so the eventual "tailor for a different role" flow is a single atomic mutation.

### Auth context

```ts
export async function createContext({ req }: { req: FastifyRequest }) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) return { userId: null };
  const { sub } = await verifySupabaseJwt(token);
  return { userId: sub as string };
}

const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { userId: ctx.userId } });
});

export const protectedProcedure = t.procedure.use(isAuthed);
```

### Rate limits

- Global: 60 req/min per IP via `@fastify/rate-limit`.
- `import.parse`: 10/hour/user.
- `export.generatePdf`: 30/hour/user.
- Max upload size: 5 MB.

### Error codes

`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST` (Zod), `TOO_MANY_REQUESTS`, `UNPROCESSABLE_CONTENT` (parse failed), `INTERNAL_SERVER_ERROR`. All typed end-to-end via tRPC.

## 7. Import Pipeline (PDF / DOCX → JSON)

```
Browser                             Node API                        Supabase
   │                                   │                               │
   │ 1. requestUploadUrl ──────────────▶                               │
   │                                   │ create import_job(pending)    │
   │                                   │ generate signed PUT URL ──────▶
   │ ◀─── { uploadUrl, storagePath } ──│                               │
   │                                                                   │
   │ 2. PUT file ─────────────────────────────────────────────────────▶
   │                                                                   │
   │ 3. import.parse(storagePath) ─────▶                               │
   │                                   │ download file ◀───────────────│
   │                                   │ detect format                 │
   │                                   │ extract text                  │
   │                                   │ heuristic parser              │
   │                                   │ Zod-validate, persist         │
   │                                   │ update import_job(done)       │
   │ ◀─── Resume (full content) ───────│                               │
```

### Parser stages

1. **Format detection.** Sniff magic bytes — `%PDF-` → PDF, `PK` → DOCX. Reject otherwise with `UNPROCESSABLE_CONTENT`.
2. **Text extraction.** PDF via `pdf-parse`; DOCX via `mammoth.extractRawText`.
3. **Top-block contact extraction.** First ~10 lines scanned with regex for email, phone, URLs (classified by host: linkedin.com, github.com, etc.), name (first non-empty line: no `@`, no digits, ≤5 words), location (city + state/country pattern).
4. **Section segmentation.** Header tokens detected case-insensitively: `experience`, `work experience`, `employment`, `education`, `skills`, `technical skills`, `projects`, `certifications`, `summary`, `objective`, `profile`. Trailing colons allowed. Lines split into `{ sectionKind: lines[] }`.
5. **Per-section parsers.**
   - **Experience / Education / Projects:** entry boundaries detected by date-range regex (`/(jan|feb|...|\d{1,2})?\s*\d{4}\s*[-–—]\s*(present|\d{4})/i`). Title/company line above the dates. Bullets are lines starting with `•`, `-`, `*`, or numbered.
   - **Skills:** split by commas, slashes, pipes; trim; dedupe; cap at 50.
   - **Summary:** entire section block joined as paragraph text.
   - **Certifications:** one line per entry; date pulled with the same regex; rest is name + issuer.
6. **Zod validation** with `ResumeContent.partial()` so missing fields don't crash. Malformed bits become `[]` or `undefined`.
7. **Persist.** Insert resume row with `title = "Imported from {filename}"`, `template = "modern"`. Mark import_job done with confidence flags per section (`parsed | partial | empty`).
8. **Confidence flags** persisted in `import_jobs.metadata`. Editor uses them to show yellow review banners on shaky sections.

**Failure mode:** the resume is always created, even with mostly-empty content. The user lands in the editor with whatever was extracted plus a banner.

**Libraries:** `pdf-parse`, `mammoth`, `nanoid`, `zod`. No native deps.

## 8. PDF Export Pipeline (JSON → polished PDF)

```
Browser                          Node API                             Supabase
   │                                │                                    │
   │ export.generatePdf(resumeId) ─▶                                     │
   │                                │ resume = drizzle.select(id)        │
   │                                │   (RLS verifies ownership)         │
   │                                │ Component = templates[res.template]│
   │                                │ html = renderToStaticMarkup(...)   │
   │                                │ html += <link rel=stylesheet> →    │
   │                                │   prebuilt templates.css           │
   │                                │ page = browser.newPage()           │
   │                                │ page.setContent(html, idle)        │
   │                                │ pdfBuffer = page.pdf(Letter)       │
   │                                │ page.close()                       │
   │                                │ upload exports/{u}/{r}-{t}.pdf ────▶
   │                                │ signedUrl = createSignedUrl(5min) ─▶
   │ ◀── { downloadUrl } ───────────│                                    │
   │ window.location = downloadUrl ────────────────────────────────────▶ │
   │ ◀──── PDF binary ───────────────────────────────────────────────── │
```

### Implementation details

- **Single shared browser.** One Puppeteer `Browser` instance created at API boot, kept alive. Each request opens a new `Page`, then closes it. Cold launch ~500ms; warm pages ~50ms.
- **Browser recycled every 200 renders** to dodge Chromium memory leaks. Counter + `await browser.close(); browser = await puppeteer.launch(...)`.
- **Templates in `packages/templates`** as React components consuming the same `ResumeContent` Zod type. Editor live preview (client-side React) and PDF export (server-side `renderToStaticMarkup` → Puppeteer) use the *exact same components*.
- **Template CSS pre-built.** Vite build step in `packages/templates` compiles Tailwind classes used by templates into a single static `templates.css`. The API serves it from disk and embeds it as a `<style>` block. No Tailwind runtime cost per render.
- **Page break safety.** Templates apply `break-inside: avoid` on each entry block.
- **Fonts.** One or two Google Fonts loaded with `<link rel="stylesheet">`; Puppeteer waits via `waitUntil: 'networkidle0'`. Fallback to system serif/sans on render error.
- **Render timeouts.** 15s page-level timeout. Exceed → `INTERNAL_SERVER_ERROR`, Sentry-captured, frontend toast.
- **Output path & retention.** `exports/{user_id}/{resume_id}-{timestamp}.pdf`. Daily cron deletes anything beyond the latest 10 per resume.
- **Docker.** API Dockerfile installs Chromium dependencies (`apt-get install -y chromium fonts-liberation libnss3 ...`) and uses `puppeteer` (which bundles Chromium). No `@sparticuz/chromium` workaround needed because Railway runs full containers.

### Live preview vs export

| | Live editor preview | "Export PDF" button |
|---|---|---|
| Where it runs | Browser (React) | Node API (Puppeteer) |
| Component rendered | `<Modern content={form}/>` | Same `<Modern content={resume}/>` |
| CSS source | Tailwind via Vite HMR | Pre-built `templates.css` injected |
| Output | Live DOM | PDF binary |

Putting templates in their own package guarantees structural parity.

## 9. Project Structure

```
eagles-hunt/
├── apps/
│   ├── web/                  # React 19 SPA (Vite)
│   │   ├── src/
│   │   │   ├── routes/       # TanStack Router (file-based)
│   │   │   ├── features/     # auth/, editor/, dashboard/, import/
│   │   │   ├── components/
│   │   │   ├── lib/trpc.ts
│   │   │   └── main.tsx
│   │   └── vite.config.ts
│   │
│   ├── api/                  # Fastify + tRPC
│   │   ├── src/
│   │   │   ├── trpc/
│   │   │   │   ├── context.ts
│   │   │   │   ├── trpc.ts
│   │   │   │   └── routers/{profile,resume,import,export}.ts
│   │   │   ├── services/{parser,pdf}/
│   │   │   ├── db/           # Drizzle schema + queries
│   │   │   ├── auth/jwt.ts
│   │   │   └── server.ts
│   │   └── Dockerfile
│   │
│   ├── extension/            # Sub-project 2 (empty for V1)
│   └── jobboard/             # Sub-project 3 (empty for V1)
│
├── packages/
│   ├── schema/               # Zod schemas + inferred TS types
│   │   └── src/resume.ts
│   ├── templates/            # Resume React components + prebuilt CSS
│   │   ├── src/{modern,classic}/index.tsx
│   │   ├── styles/templates.css
│   │   └── vite.config.ts
│   ├── ui/                   # shadcn/ui shared components
│   └── config/               # tsconfig.base.json, biome.json, lefthook.yml
│
├── infra/
│   ├── docker/Dockerfile.api
│   └── supabase/migrations/  # Drizzle-generated SQL
│
├── .github/workflows/
│   ├── ci.yml
│   └── deploy.yml
│
├── pnpm-workspace.yaml
├── turbo.json
├── biome.json
├── lefthook.yml
└── package.json
```

### Why these shared packages exist

- `packages/schema` — single source of truth for `ResumeContent` and friends. Used by `apps/web` (form validation), `apps/api` (tRPC input parsing), `apps/extension` (auto-fill mapping later), `apps/jobboard` (parsed JD shape later).
- `packages/templates` — resume React components used in both editor live preview and PDF export. Without this package the two would drift.
- `packages/ui` — shadcn components shared across web + jobboard, plus the extension popup later.
- `packages/config` — one tsconfig, one biome.json, one lefthook.yml referenced by every app.

## 10. Dev Environment

```bash
# one-time
brew install pnpm node@20
brew install supabase/tap/supabase
pnpm install

# day-to-day
supabase start                # local Postgres + Auth + Storage in Docker
pnpm dev                      # turbo runs apps/web + apps/api in parallel
```

- `supabase start` provides a real local Postgres + Auth + Storage stack — no need to hit cloud during development.
- `pnpm dev` runs `turbo dev` with hot reload on both apps.
- Drizzle migrations: `pnpm db:generate` (from schema diff), `pnpm db:migrate` (apply).

### Environment variables

```
# apps/web (.env, must be VITE_ prefixed)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_API_URL=

# apps/api (.env)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=        # server-only, bypasses RLS for admin tasks
SUPABASE_JWT_SECRET=              # for JWT verification
DATABASE_URL=                     # direct Postgres for Drizzle
SENTRY_DSN=
NODE_ENV=
PORT=4000
```

`.env` is never committed; `.env.example` is. Production secrets live in Vercel and Railway env UIs.

## 11. CI/CD and Deployment

```
.github/workflows/ci.yml       (every push)
  ├── pnpm install (cached)
  ├── turbo lint
  ├── turbo typecheck
  └── turbo test

.github/workflows/deploy.yml   (merge to main)
  └── run drizzle migrate against prod DATABASE_URL
       (Vercel + Railway auto-deploy on git push — no GH Action needed)
```

Turbo's remote cache makes CI runs incremental; typical run <30s on small changes.

### Hosts

| App | Host | Notes |
|---|---|---|
| `apps/web` | Vercel | Free tier, preview deploys per PR. |
| `apps/api` | Railway | Long-running container, Chromium pre-installed. ~$5/month hobby plan. |
| Postgres + Auth + Storage | Supabase | Free tier covers ~50K MAU, 500 MB DB, 1 GB storage. |
| Errors | Sentry | Free tier: 5K events/month. |
| Analytics | PostHog | Free tier: 1M events/month. |
| Uptime | BetterStack | Free tier: 10 monitors. |

Total infra cost at <1K users: **$5/month** (Railway).

### Branching

- Trunk-based: short-lived feature branches → PR → merge to `main` → auto-deploy.
- Vercel preview deploys per PR replace a separate staging environment for V1.
- `main` protected: required CI checks before merge.

## 12. Error Handling

One layered strategy, three boundaries: validation errors at the API edge, domain errors inside services, infrastructure errors at the bottom. Each maps to a specific tRPC error code.

| Where | Error code | Frontend behavior |
|---|---|---|
| Zod input validation fails | `BAD_REQUEST` | Inline form errors, no toast |
| User not authenticated | `UNAUTHORIZED` | Redirect to /login |
| Cross-user access attempt | `FORBIDDEN` (RLS also blocks) | 403 page |
| Resume not found | `NOT_FOUND` | 404 page |
| Rate limit hit | `TOO_MANY_REQUESTS` | Toast + disable button until reset |
| Parse fails entirely | `UNPROCESSABLE_CONTENT` | Modal: "Couldn't read this file" |
| Puppeteer render fails | `INTERNAL_SERVER_ERROR` | Toast + retry; Sentry-captured |
| Supabase / DB down | `INTERNAL_SERVER_ERROR` | Generic error boundary |

### Recovery

- Imports always create a resume row (banner in editor for partial parses).
- PDF exports are idempotent — retry button re-runs the same render.
- Mutations wrapped in TanStack Query optimistic updates with rollback on error.

### Observability

- Pino structured logs with request IDs → Railway logs.
- Sentry for unhandled exceptions and slow tRPC calls (>2s).
- PostHog for conversion funnels: signup → import → first export.

## 13. Testing Strategy

| Layer | Tool | Scope |
|---|---|---|
| Unit | Vitest | Parser heuristics (fixture corpus of 20 real-world resume PDFs → expected JSON). Pure service functions. Schema validation edge cases. |
| Integration | Vitest + local Supabase | tRPC routers end-to-end against real Postgres + Auth (`supabase start`). RLS verified by attempting cross-user access. |
| PDF rendering | Vitest + Puppeteer | Visual snapshot of each template against a golden PDF (via `pixelmatch`). |
| E2E | Playwright | (a) signup → import → edit → export, (b) signup → blank → fill → export. |
| Type check | `tsc --noEmit` | Treated as a CI test. With Drizzle + tRPC + Zod, passing types means a lot. |

We do not target a coverage percentage. We target: every parser branch covered by a real-world fixture, every tRPC procedure has a positive + a forbidden test, both templates have a snapshot test.

## 14. Risks and Open Questions

| Risk | Mitigation |
|---|---|
| Heuristic parser accuracy is rough; users get frustrated | Editor surfaces "review this section" banners, fields are easy to correct, swap to LLM parser is a one-file change |
| Puppeteer memory creep on Railway | Browser recycled every 200 renders, monitored in Sentry, can split into a dedicated render service |
| Supabase free tier limits (500 MB DB, 1 GB storage) | At ~50 KB per resume + ~200 KB per PDF, headroom for ~5K active users; upgrade path is clicking "Pro" |
| Cold start of Railway container after idle | $5/month hobby plan keeps it warm; alternatively a daily heartbeat cron |
| PII in logs | Pino redaction config strips email/phone; storage paths use UUIDs, not filenames |

## 15. Decision Log

Choices made during brainstorming, with rationale:

1. **Decompose into 3 sub-projects, build resume editor first.** Resume schema is the shared foundation; the other two need it stable before they start.
2. **V1 scope = "lean + import"** (no AI tailoring yet). AI is a much smarter feature once the structured model and extension exist and we know which fields actually matter.
3. **React + Node, not Next.js.** User-specified split.
4. **Custom Node API + Supabase for Auth/DB/Storage.** Skip writing auth from scratch; use Postgres RLS for defense-in-depth; keep the Node backend focused on interesting work (parsing, PDF render, AI later).
5. **Heuristic parser for V1, not LLM.** User choice. Accuracy will be ~60–70% on first parse; mitigated by a correction-friendly editor UX. LLM swap is a one-file change later.
6. **Standard schema** (contact, summary, experience, education, skills, projects, certifications, links) — covers what every major ATS form asks for.
7. **HTML/CSS templates + Puppeteer** for PDF export, not `@react-pdf/renderer`. "Preview matches export exactly" is critical for resume editors; Puppeteer plus shared template components delivers that.
8. **Two templates** (Modern, Classic). Sweet spot between variety and maintenance.
9. **JSONB content + relational metadata,** not fully normalized child tables. Resume is read/written as a unit; queries don't need cross-resume aggregation in V1.
10. **tRPC, not REST or GraphQL.** End-to-end type safety with the simplest setup of the three.
11. **Drizzle ORM, not Prisma.** Lighter, no codegen step, lets us write real SQL when needed.
12. **Synchronous parse and export** (no queue) for V1. Both finish in <5s; complexity-not-justified.
13. **Single Puppeteer browser shared** across requests, recycled every 200 renders. Better cold-start vs memory-leak balance than per-request browsers or never-recycling.
