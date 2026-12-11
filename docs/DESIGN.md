# Design System

## Source of design
- **Desktop & Tablet:** Directly modeled after `https://well-structured-queries.vercel.app/` (warm paper-and-ink workspace, 3-zone pan/zoom visual canvas, step timeline, 360px 3-card sidebar, Light & Dark themes).
- **Mobile (`< 768px`):** Custom responsive adaptation designed to fix cramped/unusable mobile ergonomics on the reference layout while leaving desktop and tablet layouts untouched.

## Style
Editorial technical workspace — tactile paper surfaces, crisp `1.5px` diagram edges, monospace data/code pills, warm terracotta coral & teal accents, subtle drafting-grid canvas.

## Typography
- **Sans (`--sans`):** `"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", sans-serif`
  - Base UI text: `14px`
  - Step title (`h2`): `20px` bold
  - Compact labels/pills/meta: `10.5px–13.5px`
- **Mono (`--mono`):** `"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`
  - Inline code pills, keyboard shortcut caps (`Ctrl K`, `[`), code editor blocks, inspector values, table/box measurements.

## Colors

### Light Theme (`:root`)
- **Canvas & Surfaces:**
  - `--bg: #f3f0e9` (app shell background)
  - `--surface: #fbfaf6` (primary panels & cards)
  - `--surface-2: #f5f2eb` (canvas stage base)
  - `--surface-3: #ece8de` (muted chips / nested surfaces)
  - `--face: #fffdf9` (diagram card faces)
  - `--ui-face: #ffffff` (mock browser frame)
  - `--row-idle: #f7f4ed`
- **Borders & Ink:**
  - `--line: #e5e0d5`, `--line-2: #d6d0c3`, `--edge: #1f1d1a`
  - `--ink: #1f1d1a`, `--ink-2: #47443e`, `--muted: #898478`, `--faint: #b3ada1`
- **Brand & Semantic Entity Tones:**
  - **Primary / HTML Entity (Coral):** `--accent: #e8714f`, `--accent-2: #d65d3b`, `--accent-soft: #fbe3d9`, `--a: #e8714f`, `--a-soft: #fde6dd`, `--a-side: #f2b4a0`, `--a-ink: #b94a2a`
  - **Secondary / CSS Entity (Teal):** `--b: #2e9387`, `--b-soft: #d7eeea`, `--b-side: #93cdc5`, `--b-ink: #1e6e64`
  - **Highlight / Box / Layout Metric (Amber):** `--c: #e0a030`, `--c-soft: #fbeecf`, `--c-ink: #94650f`
  - **Status:** `--ok: #3f9a62` / `--ok-soft: #dcf1e3`; `--warn: #d6544a` / `--warn-soft: #fbe1de`; `--null: #9f998d`
- **Dark Code Card:**
  - `--code-bg: #24221f`, `--code-line: #2f2c28`, `--code-hl: #4a2a24`, `--code-ink: #ebe5d9`
  - Syntax: keywords `rgb(240, 138, 108)`, HTML entity `rgb(246, 165, 138)`, CSS entity `rgb(111, 208, 195)`, identifiers `#ebe5d9`, line numbers `#6c665c` (active `#e8714f`).
- **Drafting Grid Background:** Minor `~15px` lines `rgba(31, 29, 26, 0.055)`, major `~75px` lines `rgba(31, 29, 26, 0.10)`.

### Dark Theme (`:root[data-theme="dark"]`)
- `--bg: #141311`, `--surface: #1c1b18`, `--surface-2: #22201d`, `--surface-3: #2a2824`
- `--line: #2d2b27`, `--line-2: #3b3833`
- `--ink: #f1ede5`, `--ink-2: #cbc5b9`, `--muted: #8d877b`, `--faint: #5d594f`
- `--face: #23211e`, `--edge: #a8a194`, `--row-idle: #2a2824`, `--ui-face: #1f1e1b`
- `--code-bg: #0f0e0d`, `--code-line: #1b1a18`, `--code-hl: #3a1f1a`
- Soft tints darken proportionally (`--accent-soft: #3f2219`, `--b-soft: #16302c`, `--ok-soft: #163222`, `--warn-soft: #3d1d1a`).

## Components & Layout Breakpoints

### 1. Desktop (`>= 1024px`) — Reference Parity
- `100dvh` fixed grid shell (`padding: 0 14px 14px`, `gap: 0 14px`).
- **Row 1 (`60px`):** Logo mark + **"Well-Structured `Styles`"** wordmark | Center pill tabs (`Learn` active + icon tabs) | Right controls (`Ctrl K` search button, Theme toggle).
- **Row 2 (`1fr 360px`):**
  - Left/Center `main.center` (`14px` radius): Interactive pan/zoom 3-zone Canvas (Course pill top-left, Legend top-right, HUD bottom-right) + `49px` Step Timeline bar at bottom.
  - Right `aside.right` (`360px` scrollable stack): Step Narrative card, Computed Styles / Box Inspector card, HTML & CSS Code card with **"Render order"** bar (`Parse HTML > Parse CSS > Cascade > Layout > Paint`).

### 2. Tablet (`768px – 1023px`) — Reference Parity
- Preserves the compact two-region workspace feel without breaking desktop:
  - Header condenses search button label/width slightly to prevent wrapping.
  - Right sidebar narrows gracefully (e.g., `300px–320px`) or stacks cleanly below a well-proportioned canvas stage at narrower tablet widths (`768px–860px`) while retaining full canvas + timeline visibility.

### 3. Mobile (`< 768px`) — Dedicated Touch-First Layout (Does NOT affect `>= 768px`)
Why the reference site struggles on mobile: `100dvh` locked frames, tiny zoomable horizontal 3-zone diagrams, and a 360px sidebar create cramped or clipped views on 360px–430px phones.
Our mobile layout (`@media (max-width: 767px)`):
1. **Natural Scrollable Viewport (`min-height: 100dvh`, `height: auto`):** No trapped scroll or clipped cards.
2. **Compact Mobile Header (`52px`):**
   - Left: Logo + compact title + Lesson selector trigger pill (`01 · Box Model ▾` opening a full-height Course Drawer sheet).
   - Right: Search icon button (`40×40px` touch target) + Theme toggle (`40×40px`). Secondary tabs (`Practice`, `Cheatsheets`, etc.) move cleanly into the mobile drawer header so the top bar never overflows.
3. **Top Segmented View Switcher (`Visual` | `Code & Inspector`) or Stacked Cards:**
   - **Step Narrative Card** sits cleanly at the top or immediately accessible with large `44px`-tall `Back` / `Next` touch buttons and compact `STEP X / Y` + badge.
   - **Interactive Canvas Stage (`340px–380px` height):** Auto-fits the 3 zones cleanly (switching the 3 zones inside the canvas to a compact **vertical flow** `HTML/CSS → Engine → Browser` on mobile, or swipeable/fit-to-width scale, with touch-friendly `Reset` / `Autoplay` / `Replay` pills and no overlapping legend).
   - **Computed Inspector + Code Card:** Full-width below the canvas (or reachable via instant segmented tab `Diagram` / `Code & Box` with zero horizontal scrolling).
4. **Sticky Bottom Stepper Bar (`52px`):** Thumb-friendly `<` / `Step 2 of 5` / `>` bar pinned cleanly at the bottom with safe-area padding (`env(safe-area-inset-bottom)`).

## UX requirements
- Cross-panel provenance highlighting works on hover (desktop) AND tap-to-inspect (touch/mobile).
- All interactive controls have visible focus rings and `>= 40×40px` touch targets on mobile.
- Smooth transitions respect `@media (prefers-reduced-motion: reduce)`.
