# Project Brief

## Name
Well-Structured Markup & Styles (working title: **LogicLadder CSS**)

## One-line description
An interactive, visual HTML & CSS learning platform modeled after Well-Structured Queries, showing HTML/CSS code, DOM/Box/Layout diagrams, and live rendered browser previews side-by-side step-by-step.

## Project type
Web app (static client-side interactive learning platform)

## Origin
New (greenfield project, visually inspired by `https://well-structured-queries.vercel.app/` with an improved mobile experience)

## Users
Public learners (beginners to intermediate web developers learning HTML & CSS visually)

## Connectivity
Online static web app (runs completely in the browser with no backend API required; works offline once loaded in browser)

## Data storage
None (no database). All curriculum chapters, lessons, steps, and diagrams live in versioned static application data files. Optional browser `localStorage` is used only on the client for theme preference (`light` / `dark`) and local lesson completion checkmarks.

## Authentication
None (no login, no user accounts, no backend auth)

## AI / ML involved
None

## UI
Design direction derived from `https://well-structured-queries.vercel.app/` for desktop and tablet views (warm paper-and-ink palette, 60px top bar, gridded pan/zoom 3-zone canvas, bottom step timeline, 360px right narrative/inspector/code sidebar, Light & Dark themes), paired with a dedicated, non-cramped mobile layout (`< 768px`) that does not disturb desktop or tablet layouts.

## Tech stack
**React + TypeScript + Vite** with modular CSS custom properties (`accepted` in `docs/DECISIONS.md`).

## Platforms and distribution
Modern desktop, tablet, and mobile web browsers (Chrome, Edge, Firefox, Safari); deployable to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

## Constraints
- No login or authentication system
- No database or server backend
- Desktop (`>= 1024px`) and tablet (`768px–1023px`) layouts must closely match the reference workspace proportions without regression
- Mobile (`< 768px`) layout must be thoughtfully redesigned for touch readability and navigation without altering desktop/tablet layouts
- Must maintain high contrast, keyboard shortcuts (`Ctrl K`, `[`, arrow keys), and `prefers-reduced-motion` support

## Open questions
1. Confirm final tech stack choice: **React + TypeScript + Vite** (recommended) vs. Vanilla HTML/CSS/JS.
2. Confirm final brand/title name (e.g., *Well-Structured Styles*, *Well-Structured Markup*, or *LogicLadder*).
3. Confirm starting curriculum scope (MVP: 4 interactive chapters — *HTML Structure*, *Box Model*, *Flexbox*, *CSS Grid*).
