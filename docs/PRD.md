# Product Requirements Document (PRD)

## Product
Well-Structured Markup & Styles — Interactive Visual HTML & CSS Learning Platform

## Problem
Beginners learning HTML and CSS often memorize tags and properties in isolation without seeing how HTML structure, browser layout calculations (DOM tree, Box Model, specificity, Flexbox axes, Grid tracks), and the final rendered webpage connect step-by-step. Existing interactive tools either feel like cluttered text editors or break down on mobile screens.

## Target users
- Beginners learning HTML structure and CSS layout from scratch
- Developers who want a clear mental model of how browsers parse HTML/CSS and compute layout
- Learners browsing on desktop, tablet, or mobile devices

## Goal
Deliver a zero-login, zero-database, visual HTML & CSS learning workspace where every concept is taught through animated, incremental steps connecting **Source (HTML/CSS)** → **Browser Engine (DOM / Box Model / Layout Diagram)** → **Live Rendered Preview**.

## Core features
1. **Workspace-First Learning View (`100dvh` on desktop/tablet)**
   - Opens directly into Lesson 1 (no marketing landing page or signup gate).
   - 60px top header with product tabs (`Learn` active; `Practice`, `Cheatsheets`, `Challenges`, `Progress` stubs/roadmap), `Ctrl K` search trigger, Light/Dark theme toggle.
2. **Interactive 3-Zone Visual Canvas**
   - Gridded pan/zoom stage with drag-to-pan, scroll-to-zoom, and double-click/reset controls.
   - **Zone 1 (`HTML & CSS` Source):** Color-coded HTML element cards (Coral) and CSS rule cards (Teal).
   - **Zone 2 (`DOM / LAYOUT ENGINE`):** Visual diagrams for DOM nesting, specificity scoring, Box Model layers (`margin`, `border`, `padding`, `content`), Flexbox main/cross axes, and CSS Grid tracks.
   - **Zone 3 (`BROWSER` Frame):** Crisp mock browser frame (`my-site.dev/...`) rendering the live styled output with status badges (`✓ 3 flex items → 1 row`).
   - Floating **Course Drawer** (`[` shortcut), top-right legend, bottom-right **HUD** (Autoplay `P`, Replay `R`, Zoom `-`/`F`/`+`), and bottom **Step Timeline Bar**.
3. **Cross-Panel Provenance Highlighting**
   - Hovering or tapping an element in the Browser Preview highlights the exact corresponding HTML tag, Box/Layout node, Computed Style row, and CSS rule across all panels.
4. **Right Sidebar (`360px` on desktop)**
   - **Step Narrative Card:** `STEP X / Y`, semantic category badge (`CONCEPT`, `MARKUP`, `LAYOUT`, `WATCH OUT`, `CHANGE`), concise explanation with inline code pills, `Back` / `Next` buttons.
   - **Computed Styles / Box Inspector Card:** Tabular breakdown of active element properties, box dimensions, or specificity/error states.
   - **HTML & CSS Code Card:** Dark code block (`#24221f`) with line numbers, entity-synced syntax colors, active line highlights, and a **"Render order"** pipeline (`Parse HTML > Parse CSS > Cascade > Layout > Paint`).
5. **Quick Search (`Ctrl K` / `/`) & Progress**
   - Keyboard-navigable search modal filtering chapters and lessons, plus local-only completion checkmarks via `localStorage`.
6. **Dedicated Responsive Mobile Layout (`< 768px`)**
   - Preserves desktop (`>= 1024px`) and tablet (`768px–1023px`) layouts untouched while giving mobile screens a dedicated vertical/segmented workspace (compact header, stacked/tabbed Canvas vs. Inspector/Code switcher, touch-friendly Step Narrative card, sticky bottom step stepper, and full-screen drawer/search sheets).

## MVP (smallest useful version)
- Full interactive UI shell (Header, Light & Dark themes, Course Drawer, `Ctrl K` Search, Pan/Zoom Canvas, Autoplay/Replay HUD, Step Timeline, 3-card Right Sidebar, and dedicated Mobile layout).
- **4 complete interactive chapters (12–16 multi-step lessons):**
  1. `01. HTML Structure & DOM` (tags, nesting, parent/child tree, semantic elements)
  2. `02. The Box Model` (content, padding, border, margin, `box-sizing: border-box`)
  3. `03. Flexbox Layout` (flex container, main vs. cross axis, `justify-content`, `align-items`, `gap`/`wrap`)
  4. `04. CSS Grid` (grid tracks, `fr` units, `grid-template-columns`, `gap`, spanning)

## Out of scope (for now)
- User authentication, login, profiles, or cloud sync
- Backend server or database storage
- Arbitrary user code execution sandbox / full IDE compiler (Practice/Challenges tabs can show planned roadmap toasts first, just like the reference site)
- Multi-language i18n translation files (English first; UI keeps clean hook for future i18n)

## Non-functional requirements
- **Performance:** Instant initial load (< 1.5s on broadband), 60fps canvas pan/zoom and step transitions.
- **Offline behavior:** Static bundle requires zero runtime API calls; works from local/cached assets.
- **Privacy / data handling:** Zero PII collected; only theme & lesson progress stored locally in `localStorage`.
- **Accessibility:** Keyboard navigation for steps, drawer, and search modal; ARIA labels on icon buttons; WCAG AA text contrast in both Light and Dark themes; honors `prefers-reduced-motion`.
- **Supported platforms:** Modern evergreen browsers on Desktop (`>= 1024px`), Tablet (`768px–1023px`), and Mobile (`320px–767px`).

## Success criteria
A user should be able to:
1. Open the app directly into Chapter 1 Step 1 with zero login or setup.
2. Step forward/backward through animated HTML & CSS lessons, use Autoplay (`P`) and Replay (`R`), and see Zone 1 → Zone 2 → Zone 3 + Sidebar update in sync.
3. Hover/tap any rendered element in the Browser Preview and immediately see its matching HTML node, Box/Layout diagram part, Computed Style row, and CSS rule highlighted.
4. Pan/zoom the diagram canvas and reset view cleanly.
5. Open the Course Drawer (`[`) and Search Modal (`Ctrl K`) to jump to any lesson.
6. Switch seamlessly between Light and Dark themes.
7. Use the entire learning experience comfortably on a `375px` mobile phone without horizontal overflow or overlapping panels, while desktop (`1440px`) and tablet (`820px`) retain the reference two-column layout.
