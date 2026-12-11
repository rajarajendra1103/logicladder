# Architecture

## Style
Client-only Static Single-Page Application (SPA) — zero backend, zero database, zero authentication.

## Components
| Layer | Choice | Why (see `docs/DECISIONS.md`) |
|---|---|---|
| UI / Interface | React 18 + TypeScript + Vite (proposed) | Synchronizes multi-panel state (canvas, provenance hover, inspector, code highlights, mobile tabs) cleanly |
| Styling | Modular CSS + CSS Custom Properties | Matches the exact Light/Dark token system and allows isolated responsive media queries for mobile vs. tablet/desktop |
| Curriculum Data | Typed local TypeScript/JSON lesson definitions | Eliminates need for a database; type-checks every step, diagram node, computed style, and provenance link |
| Local State | React Context / state hooks + `localStorage` | Persists theme and lesson completion locally without login |
| Hosting / Runtime | Static files (`dist/`) on Vercel / Netlify / static web server | Zero server runtime or secrets required |

## Data flow
```text
Static Lesson Registry (chapters -> lessons -> steps)
        │
        ▼
App Store / Lesson State (activeLessonId, activeStepIndex, hoveredTargetId, panZoom, theme)
        ├──► Top Header & Course Drawer & Search Modal (navigation, filter, progress)
        ├──► Interactive Canvas (Zone 1 Source -> Zone 2 Engine Diagram -> Zone 3 Mock Browser)
        │         └──► Hover/Tap element ──► updates hoveredTargetId across all panels
        ├──► Step Timeline Bar (step selection, autoplay timer)
        └──► Right Sidebar (Step Narrative + Computed Inspector + Code & Render Pipeline)
```

## Folder structure
```text
LogicLadder/
├── docs/
│   ├── BRIEF.md
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN.md
│   ├── DECISIONS.md
│   ├── MEMORY.md
│   ├── TEST_PLAN.md
│   └── SECURITY.md
├── RULES.md
├── TASKS.md
├── README.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/
    │   ├── tokens.css          # Light & dark theme variables, typography, radii, shadows
    │   ├── layout.css          # Desktop/tablet shell + isolated mobile (<768px) layout rules
    │   └── components.css      # Canvas, diagrams, sidebar cards, modals, drawer
    ├── data/
    │   ├── types.ts            # Lesson, Step, DiagramNode, ComputedRow, Provenance types
    │   └── chapters/           # Chapter 01..04 interactive lesson step definitions
    ├── state/
    │   └── useLessonStore.ts   # Navigation, autoplay, localStorage theme/progress, hover sync
    ├── components/
    │   ├── Header.tsx
    │   ├── CourseDrawer.tsx
    │   ├── SearchModal.tsx
    │   ├── CanvasStage.tsx     # Pan/zoom viewport, 3 zones, legend, HUD
    │   ├── diagrams/           # DOM tree, Box Model, Flexbox, CSS Grid visualizers
    │   ├── MockBrowser.tsx     # Zone 3 rendered preview + status bubble
    │   ├── StepTimeline.tsx
    │   └── Sidebar.tsx         # Narrative card, Computed Inspector card, Code + Render Order card
    └── tests/                  # Unit & component tests
```

## Architectural rules
- **Zero backend / zero auth:** Never add network API calls, login gates, or database clients.
- **No unsafe HTML injection:** Render Zone 3 mock browser previews from structured declarative lesson descriptors/React components rather than raw unsanitized `dangerouslySetInnerHTML`.
- **Single source of truth for lessons:** Every step's Zone 1 HTML/CSS tokens, Zone 2 engine diagram, Zone 3 preview, Inspector rows, and Code block derive from one typed `StepDefinition` object so panels never drift out of sync.
- **Isolated responsive overrides:** Keep desktop (`>= 1024px`) and tablet (`768px–1023px`) layout styles intact; place mobile-specific layout shifts cleanly inside `@media (max-width: 767px)` rules.
- **Separation of concerns:** Lesson data (`src/data/`) contains declarative lesson content only; UI layout and rendering components live in `src/components/`.
