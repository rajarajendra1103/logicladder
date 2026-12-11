# Well-Structured Styles (LogicLadder)

An interactive, visual HTML & CSS learning platform inspired by [Well-Structured Queries](https://well-structured-queries.vercel.app/).

Watch how **HTML & CSS source** flows through the **Browser Engine (DOM, Box Model, Flexbox, Grid)** into a **Live Rendered Preview** step-by-step—with zero login and zero database required.

## Features
- **Visual 3-Zone Canvas:** Pan, zoom, and auto-fit stage connecting Source Code → Browser Engine Diagram → Live Mock Browser.
- **4 Interactive Chapters:** *HTML Structure & DOM*, *The Box Model*, *Flexbox Layout*, and *CSS Grid* (zero login, zero database).
- **Cross-Panel Provenance:** Hover (desktop) or tap (mobile) any rendered element to highlight its exact HTML tag, layout box, computed styles, and CSS rule.
- **Step-by-Step Animations:** Step timeline with Autoplay (`P`), Replay (`R`), and logical Render Order pipeline (`Parse HTML > Parse CSS > Cascade > Layout > Paint`).
- **Light & Dark Themes:** Warm paper-and-ink light mode + dark mode persisted locally in `localStorage`.
- **Desktop, Tablet & Mobile Optimized:** Preserves the two-column workspace on desktop and tablet while providing a clean, touch-friendly mobile layout (`< 768px`).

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
- [`docs/PRD.md`](./docs/PRD.md) — Product requirements & MVP scope
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System design & folder layout
- [`docs/DESIGN.md`](./docs/DESIGN.md) — Color tokens, typography, desktop/tablet/mobile specs
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — Recorded architecture decisions
- [`docs/MEMORY.md`](./docs/MEMORY.md) — Current project state
- [`docs/TEST_PLAN.md`](./docs/TEST_PLAN.md) — Verification & responsive QA matrix
- [`docs/SECURITY.md`](./docs/SECURITY.md) — Client-side security guidelines
- [`RULES.md`](./RULES.md) & [`TASKS.md`](./TASKS.md) — Development rules & task breakdown
