# 𝓛ogic𝓛ader

An interactive, visual HTML & CSS learning platform built with **React + TypeScript + Vite**.

Watch how **HTML & CSS source code** flows through the **Browser Engine (DOM, Box Model, Flexbox, Grid, Gradients, Shadows)** into a **Live Rendered Preview** step-by-step—with zero login and zero database required.

## Features
- **Interactive 3-Zone Visual Canvas:** Pan, zoom, and auto-fit stage connecting Source Code (with sequential typed line reveal) → Browser Engine Diagrams → Live Rendered UI.
- **20 Chapters & 86 Lessons:** Complete HTML-first to CSS progression covering Page Skeleton, Webpage Structure, Text & Links, Lists/Media/Tables, Forms, Semantic HTML, Accessibility, Box Model, Selectors, Colors & Typography, Flexbox, Positioning, Responsive Design, CSS Grid, Advanced Grid, Gradients, Shadows & Effects, Motion, Intermediate CSS, and Final Projects.
- **3 Learning Modes per Lesson:**
  - **Learn:** Step-by-step animated explanations with beginner-friendly guides, DevTools overlays, draggable Box/Gradient/Shadow visualizers, and Computed Styles inspector.
  - **Practice:** Live HTML & CSS code editors (tabbed or split view) with `[HTML]`/`[CSS]` starter tasks, standalone `.html` download, and responsive viewport switches (`375px`, `768px`, `Full`).
  - **Challenge:** Automated live DOM & computed-style checks comparing **Your Result** against **Target Preview**, plus hints, reset, and solution toggle.
- **Cross-Panel Provenance:** Hover (desktop) or tap (mobile) any rendered element to highlight its exact HTML tag, DOM node, computed styles, and CSS rule across all panels.
- **Local Progress Dashboard & Certificate:** Track completed lessons, challenges, bookmarks, study notes, and learner profile locally—plus export/upload a tamper-checked `.json` progress file and unlock the printable **Official Completion Certificate** at 100% (`86/86`).
- **Light & Dark Themes:** Warm paper-and-ink light mode + dark mode saved locally in `localStorage`.
- **Desktop, Tablet & Mobile Ready:** Dedicated two-column workspace on desktop and tablet (`>= 768px`), plus a touch-friendly mobile layout (`< 768px`).

## Getting Started
```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit & component tests
npm run lint     # Run ESLint
npm run build    # Type-check and build static dist/
```

## Documentation
Project planning and architecture live in [`docs/`](./docs):
- [`docs/BRIEF.md`](./docs/BRIEF.md) — Project overview & constraints
- [`docs/PRD.md`](./docs/PRD.md) — Product requirements & curriculum scope
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System design & folder layout
- [`docs/DESIGN.md`](./docs/DESIGN.md) — Color tokens, typography, desktop/tablet/mobile specs
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — Recorded architecture decisions
- [`docs/MEMORY.md`](./docs/MEMORY.md) — Current project state
- [`docs/TEST_PLAN.md`](./docs/TEST_PLAN.md) — Verification & responsive QA matrix
- [`docs/SECURITY.md`](./docs/SECURITY.md) — Client-side security guidelines
- [`RULES.md`](./RULES.md) & [`TASKS.md`](./TASKS.md) — Development rules & task breakdown
