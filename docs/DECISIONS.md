# Architecture Decisions

## ADR-001: Frontend Tech Stack Selection
- **Decision:** React + TypeScript + Vite (static SPA build)
- **Options considered:**
  - Option A: Vanilla HTML + CSS + ES Modules (zero-build)
  - Option B: React + TypeScript + Vite
  - Option C: Next.js (App Router / Static Export)
- **Reason:** This learning workspace requires synchronized multi-panel state (cross-panel hover/tap provenance across Zone 1/2/3/Inspector/Code, step animations, autoplay, pan/zoom transforms, `Ctrl K` search, Course Drawer, and dedicated mobile vs. desktop UI modes) across 4+ interactive chapters. React + TypeScript + Vite handles shared state and typed lesson schemas cleanly—preventing silent typos in `provenanceId` links or diagram descriptors across 60+ steps—with fast dev iteration and pure static output (no server required).
- **Trade-offs:** Requires Node.js and a Vite build step (`npm run build`) instead of opening a raw HTML file directly over `file://`.
- **Status:** accepted (Option B approved; TypeScript retained for typed lesson/diagram safety)

## ADR-002: Zero Login & Zero Database Architecture
- **Decision:** Static client-side curriculum data + `localStorage` only for theme and local progress checkmarks; no authentication, no backend API, no database.
- **Options considered:**
  - Option A: Static local data + `localStorage`
  - Option B: SQLite / Supabase backend with user accounts
- **Reason:** Explicit project requirement ("no login, no database"). Eliminates hosting complexity, privacy risk, and friction for learners—opens straight into Lesson 1.
- **Trade-offs:** Lesson progress is browser-local and does not sync across devices.
- **Status:** accepted

## ADR-003: Desktop/Tablet Parity + Dedicated Mobile Layout
- **Decision:** Keep desktop (`>= 1024px`) and tablet (`768px–1023px`) layout faithful to the `well-structured-queries.vercel.app` two-column `100dvh` workspace, while isolating a redesigned touch-friendly layout inside `@media (max-width: 767px)`.
- **Options considered:**
  - Option A: Shrink desktop two-column `100dvh` layout proportionally onto mobile
  - Option B: Dedicated mobile vertical/segmented layout isolated behind `< 768px` breakpoint
- **Reason:** The reference site excels on desktop and tablet but becomes cramped on narrow mobile viewports. Isolating mobile rules ensures zero regression on desktop/tablet while giving phone users an ergonomic experience.
- **Trade-offs:** Slightly more CSS and responsive state (e.g., mobile view tabs / tap-to-inspect fallback for hover), requiring verification across all three breakpoints.
- **Status:** accepted

## ADR-004: Styling Approach (Modular CSS + Custom Properties)
- **Decision:** Use clean modular CSS files with CSS Custom Properties (`tokens.css`, `layout.css`, `components.css`) rather than Tailwind or a UI component library.
- **Options considered:**
  - Option A: Modular CSS + CSS Custom Properties
  - Option B: Tailwind CSS
  - Option C: Material UI / Chakra
- **Reason:** Matches the exact design tokens of the reference app (`--bg`, `--surface`, `--accent`, `--a`, `--b`, `--code-bg`, drafting grid backgrounds) with zero runtime CSS-in-JS overhead and clean separation between desktop/tablet and mobile breakpoints.
- **Trade-offs:** Manual class naming discipline required.
- **Status:** accepted
