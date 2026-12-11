# Development Rules

## General
- Follow the chosen stack in `docs/ARCHITECTURE.md` and `docs/DECISIONS.md`. Do not switch technologies without asking.
- Reuse existing components, tokens, and helpers before creating new ones.
- Keep functions small and files focused.
- Do not modify unrelated files.
- If requirements are unclear, ask before coding.

## Before coding
- Read `docs/BRIEF.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/DECISIONS.md`, `docs/MEMORY.md`, and the current task in `TASKS.md`.
- Inspect existing implementation before editing.
- For large changes, share a short plan and wait for approval.

## Choices
- When a stack, library, or UI choice is open, propose 2–3 options with trade-offs.
- Record every approved choice in `docs/DECISIONS.md`.

## Layout & Responsive Discipline
- Preserve desktop (`>= 1024px`) and tablet (`768px–1023px`) reference layout proportions at all times.
- Implement mobile improvements (`< 768px`) strictly within isolated mobile media queries/layout switches so desktop and tablet views are never disturbed.

## Security
- Never introduce login gates, hidden trackers, or external API secrets.
- Never render lesson HTML/CSS snippets using raw `dangerouslySetInnerHTML`; use typed declarative components.
- Validate `localStorage` data safely with fallbacks.

## Testing
- Add unit/component tests for lesson state, navigation, search filtering, and provenance linking.
- Run typecheck, lint, tests, and build after each task.
- Verify desktop (`1440px`), tablet (`820px`), and mobile (`375px`) viewports for UI tasks.
- Fix failures before moving on.

## Git & Documentation
- Small commits with clear messages (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
- Update `TASKS.md` and `docs/MEMORY.md` at the end of each task/session.

## Reporting
- After each task report: files changed, what was done, tests/checks run, and any remaining issues.
