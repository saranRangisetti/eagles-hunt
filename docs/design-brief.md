# Eagles Hunt — Apple-style UI Redesign Brief

> Hand this brief to Claude (claude.ai) to generate UI mockups/artifacts, then we implement
> them in the real codebase. Work screen-by-screen. Keep the design system identical across
> every screen.

---

## 0. Product in one line

**Eagles Hunt** is a résumé builder + live job board (9,000+ jobs from Greenhouse, Lever,
Workday) + a Chrome extension that auto-fills job applications and scores how well your résumé
matches each posting.

Audience: job seekers (new grads → mid-career). Tone we want: **calm, premium, trustworthy,
effortless** — the opposite of the current loud dark/gold theme.

---

## 1. Aesthetic direction — "Apple clean"

The feeling: walking into an Apple Store. Lots of white. One product in a spotlight. Nothing
shouts. Type does the work, color is a quiet accent.

Principles:
- **Light, airy, minimal.** White / near-white backgrounds. Content floats in space.
- **Generous whitespace.** Padding is bigger than feels comfortable. Breathing room everywhere.
- **One accent color, used sparingly.** Mostly neutrals; accent only for primary actions & key data.
- **Soft, not flat.** Subtle shadows, gentle rounded corners (12–20px), hairline borders.
- **Type-led hierarchy.** Big, tight, confident headlines. Quiet secondary text.
- **Restraint in motion.** Smooth, slow, few. A gentle fade/slide on load. No bouncy chaos.

What to AVOID (this is what we're moving away from):
- Dark backgrounds, gold orbs, glassmorphism, noise textures, neon gradients, heavy borders,
  loud pills, multi-color palettes.

---

## 2. Design system (lock this first, reuse on every screen)

### Color
```
--bg          #FBFBFD   (page background — Apple's off-white)
--surface     #FFFFFF   (cards, sheets)
--surface-2   #F5F5F7   (subtle inset panels, hover)
--border      #E8E8ED   (hairline dividers)
--text-1      #1D1D1F   (near-black — headings & body)
--text-2      #6E6E73   (secondary text)
--text-3      #A1A1A6   (tertiary / captions)
--accent      #0071E3   (Apple blue — primary buttons, links, key numbers)
--accent-press #0077ED
--success     #34C759   (good match score)
--warn        #FF9F0A   (medium score)
```
> Pick ONE accent. Apple blue (#0071E3) is the safe default. If you want warmer, a single
> graphite/black accent also reads very "Apple". Do not use more than one accent + the two
> semantic colors.

### Typography
- **Headings/Display:** SF Pro Display feel. Web substitute: **"Geist"** (already in the repo) or
  **"Switzer"/"General Sans"** — clean, geometric-humanist. Tight letter-spacing on large sizes.
- **Body/UI:** Same family or **"Geist"** at regular weight. Numbers: tabular figures.
- Scale (desktop): Hero 56–72px / Section 32–40px / Card title 20–24px / Body 16–17px /
  Caption 13–14px. Line-height generous (1.4–1.6 body, 1.05 hero).
- Weights: mostly 400/500, 600 for emphasis, 700 only for hero. Avoid heavy black weights.

### Shape & depth
- Radius: cards 16–20px, buttons 10–12px (pill for primary CTA is fine), inputs 10px.
- Shadow: very soft, low opacity — `0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06)`.
- Borders: 1px hairline `--border`, used instead of heavy shadows where possible.

### Buttons
- **Primary:** solid `--accent`, white text, pill or 12px radius, subtle press-darken.
- **Secondary:** white surface, hairline border, `--text-1`.
- **Tertiary/link:** text-only, accent color, underline on hover.

### Motion
- Page load: content fades up 8px, staggered ~60ms, ease `cubic-bezier(.16,1,.3,1)`, ~500ms.
- Hover: scale 1.01 / shadow lift, 200ms. That's it. Calm.

---

## 3. Screens to design (in build order)

Design each as a separate Claude artifact using the SAME system above.

### Web app
1. **Landing / hero** (`/`) — headline "Build a résumé. Land the job.", subhead about 9,000+
   live jobs + one-click autofill, primary CTA "Start free", secondary "View templates".
   Sections: hero, 3 feature cards (Build, Browse jobs, Autofill), logo row
   (Greenhouse/Lever/Workday), footer. Apple product-page rhythm: big centered hero, then
   alternating roomy feature sections.
2. **Auth** (`/login`, `/signup`) — centered single card on `--bg`, email/password, big friendly
   inputs, primary button, link to switch mode. Minimal.
3. **Dashboard / résumé library** (`/dashboard`) — "Your résumés" heading, grid of résumé cards
   (title, last edited, template chip, menu), prominent "New résumé" button, empty state.
   Top actions: Find jobs, Import existing.
4. **Résumé editor** (`/editor/:id`) — two-pane: left = section forms (Summary, Skills,
   Experience, Education…), right = live A4 résumé preview on a soft gray canvas. Clean form
   fields, section accordions, autosave indicator. This is the core workspace — prioritize calm.
5. **Job board** (`/jobs`) — searchable/filterable list of job cards (company, title, location,
   source tag, match score badge, Save / Apply). Filters rail. Match score uses success/warn color.
6. **Job detail** (`/jobs/:id`) — company header, role, description, "Autofill with résumé" CTA,
   match breakdown, Save.
7. **Saved jobs** (`/saved`) — same card grid, saved-only.
8. **Import** (`/import`) — drag-drop résumé upload (PDF/DOCX), parse progress, then redirect to
   editor. Apple-style upload zone: large dashed rounded area, icon, one line of help text.
9. **Templates / demo** (`/demo`) — gallery of résumé templates as paper thumbnails.

### Chrome extension (on-page, overlays a job site — keep it COMPACT)
10. **Sidebar overlay** (`apps/extension/src/sidebar`) — narrow right-side panel: company/role
    header, big **match score** ring, "Autofill" primary button, "Your autofill information"
    list, "Generate custom résumé", completion progress bar. Light, but must read clearly over a
    busy host page (use solid white surface + soft shadow, not glass).
11. **Resume picker modal** — list of saved résumés (primary tag, versions), résumé preview on the
    right, template toggle, "Download / Apply" actions. (See screenshot 2.)
12. **Popup** (`apps/extension/src/popup`) — small dropdown panel: account, default résumé picker,
    quick links. Tiny footprint, same system.

> Extension note: it renders OVER third-party sites (Workday, Greenhouse). It needs a solid white
> surface, strong hairline/shadow separation, and a slightly tighter scale than the web app.

---

## 4. How to use Claude to design each screen

For EACH screen, paste a prompt like this into claude.ai:

```
Design the [SCREEN NAME] for Eagles Hunt as a single self-contained HTML+CSS artifact.

Use this exact design system: [paste Section 2 — color, type, shape, buttons, motion].

Aesthetic: Apple-clean — light, airy, minimal, one accent (#0071E3), generous whitespace,
soft shadows, type-led hierarchy. No dark mode, no glass, no gradients, no noise.

Content for this screen: [paste the matching item from Section 3].

Make it desktop-first, responsive, production-quality. Use Geist (or system-ui fallback) for
type. Show realistic placeholder content. One calm staggered fade-up on load.
```

Tips:
- Design screen 1 (landing) first, approve the system, then reuse the SAME system text verbatim
  for every later screen so they stay consistent.
- Ask Claude for variations on the hero only; keep the rest consistent.
- When happy, save each artifact's HTML/CSS — we translate it to React + Tailwind v4 in the repo.

---

## 5. Implementation plan (after designs are approved)

Our stack: React 19, TanStack Router, **Tailwind v4** (beta), tRPC. Current theme lives in
`apps/web/src/styles.css` (web) and `apps/extension/src/*/styles.css` (extension).

Steps once you bring back the Claude designs:
1. **Tokens** — replace theme variables in `apps/web/src/styles.css` with the Section 2 palette,
   type, radii, shadows. Wire Geist font. One source of truth.
2. **Primitives** — rebuild shared classes/components: `btn-primary`, `btn-secondary`, `card`,
   `input`, `pill`, `page` container. Remove `.glass`, `.gold-orb`, `.noise`, gold gradients.
3. **Per screen** — port each approved design to its route, screen by screen, in the build order
   above. Reuse the primitives; no one-off styles.
4. **Extension** — apply the same tokens to `extension` styles; tighten scale; ensure solid
   surfaces for over-page legibility.
5. **Polish pass** — spacing audit, motion, empty/loading/error states, responsive, a11y
   (contrast, focus rings), dark-host-page legibility for the extension.
6. **Verify** — run the app (`pnpm dev`), screenshot each screen, compare to the Claude designs.

> We'll do this autonomously once you approve the designs — no per-screen check-ins needed.

---

## 6. What I need back from you

1. Confirm the **accent color** (Apple blue #0071E3, or graphite/black, or your pick).
2. Confirm the **font** (Geist = already installed & free, recommended; or name another).
3. The **Claude designs** (HTML/CSS artifacts or screenshots) for the screens you want first.

Then I implement.
