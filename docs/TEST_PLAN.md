# Test Plan

## Verification Scope
Every implemented task must pass type-checking, linting, unit/component tests, and responsive viewport checks across Desktop, Tablet, and Mobile.

## 1. Core Interactive Flows
- **Initial Load:** App opens directly into Chapter 01, Lesson 1, Step 1 with zero login prompt or network dependency.
- **Step Navigation:** Clicking `Next`, `Back`, timeline step dots, or pressing `←` / `→` updates Zone 1 (Source), Zone 2 (Diagram), Zone 3 (Browser), Narrative Card, Computed Inspector, Code Block, and Render Order bar in sync.
- **Autoplay & Replay:** Pressing `P` / clicking Autoplay advances steps on a timer and stops cleanly at the final step or on user interaction; `R` replays the current step's entrance animation.
- **Pan & Zoom Canvas:** Dragging pans, mouse wheel / `+` / `-` zooms within min/max bounds, `F` or double-click resets view.
- **Course Drawer (`[`):** Opens/closes drawer, switches chapters/lessons, marks completed lessons locally (`localStorage`).
- **Search Modal (`Ctrl K` / `/`):** Opens modal, filters lessons by keyword/property, supports `↑`/`↓`/`Enter`/`Esc` navigation, jumps directly to selected lesson.
- **Theme Toggle:** Switches smoothly between Light (`#f3f0e9`) and Dark (`#141311`) themes and persists choice in `localStorage`.
- **Cross-Panel Provenance:** Hovering (desktop) or tapping (mobile) an element in the Browser Preview highlights its exact matching HTML node, Diagram box/axis, Inspector row, and Code line(s) while dimming unrelated items.

## 2. Responsive Layout Matrix (Critical Requirement)
| Breakpoint | Viewport Tested | Expected Layout & Pass Criteria |
|---|---|---|
| **Desktop** | `1440 × 900` | `100dvh` 2-column grid (`1fr 360px`), 60px header, horizontal 3-zone canvas, bottom step timeline, 3-card scrollable right sidebar. Zero overlap or clipping. |
| **Tablet** | `820 × 1080` & `1024 × 768` | Reference workspace structure preserved cleanly; header controls do not wrap awkwardly; canvas + timeline + sidebar remain balanced and usable. |
| **Mobile** | `375 × 812` & `390 × 844` | Dedicated mobile layout active: compact 52px header, zero horizontal page overflow (`scrollWidth <= innerWidth`), >= 40px touch targets, readable canvas & inspector/code views, sticky bottom stepper with safe-area support, full-screen drawer/search sheets. |

## 3. Accessibility & Motion
- Visible `:focus-visible` outlines on all buttons, links, tabs, and modal items.
- Keyboard trap inside open Search Modal with `Esc` close restoring focus.
- Animations respect `@media (prefers-reduced-motion: reduce)`.
- Text contrast meets WCAG AA in both Light and Dark themes.
