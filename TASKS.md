# Tasks

Workflow per task: Understand > Plan > Implement > Test > Review > Update `MEMORY.md` > Next task.

## Phase 1: Setup
- [x] `TASK-001` Initialize React + TypeScript + Vite project, configure ESLint/TypeScript/Vitest and `.gitignore` (after stack approval)
- [x] `TASK-002` Implement design tokens (`tokens.css` Light & Dark themes, `Inter` & `JetBrains Mono` fonts, drafting grid patterns)

## Phase 2: Workspace Shell & Core Vertical Slice
- [x] `TASK-003` Build responsive app shell (`Header.tsx`, `layout.css` matching Desktop/Tablet `1fr 360px` + dedicated Mobile `<768px` layout)
- [x] `TASK-004` Define typed lesson schema (`src/data/types.ts`) and state store (`useLessonStore.ts`: steps, autoplay, replay, `localStorage` theme/progress, hover/tap provenance)
- [x] `TASK-005` Build interactive pan/zoom `CanvasStage.tsx` (3-zone layout, legend, HUD, mobile auto-fit/vertical flow) + `StepTimeline.tsx`
- [x] `TASK-006` Build 3-card `Sidebar.tsx` (Step Narrative, Computed Styles/Box Inspector, Syntax-highlighted HTML/CSS Code card + Render Pipeline bar)

## Phase 3: Visual Diagrams & Interactive Curriculum
- [x] `TASK-007` Build `MockBrowser.tsx` (Zone 3) + cross-panel provenance highlighting (hover on desktop, tap-to-inspect on mobile)
- [x] `TASK-008` Author Chapter 01 (*HTML Structure & DOM*) + DOM Tree diagram visualizer
- [x] `TASK-009` Author Chapter 02 (*The Box Model*) + interactive Margin/Border/Padding/Content diagram visualizer
- [x] `TASK-010` Author Chapter 03 (*Flexbox Layout*) + Main/Cross Axis & Flex Track visualizer
- [x] `TASK-011` Author Chapter 04 (*CSS Grid*) + Grid Tracks/Lines/Spanning visualizer

## Phase 4: Navigation Overlays, Polish & Verification
- [x] `TASK-012` Build `CourseDrawer.tsx` (`[` shortcut, chapter list, completion checkmarks) & `SearchModal.tsx` (`Ctrl K` / `/`, keyboard navigation)
- [x] `TASK-013` Add header tab toast feedback (`Practice`, `Cheatsheets`, `Challenges`, `Progress`) & keyboard shortcut controller (`←`, `→`, `P`, `R`, `+`, `-`, `F`, `[`, `Ctrl K`)
- [x] `TASK-014` Run full test suite, accessibility & reduced-motion audit, and Desktop (`1440px`) / Tablet (`820px`) / Mobile (`375px`) responsive QA
