# Security Guidelines

This application is a **static, client-only learning platform** with **no authentication, no database, and no backend server**. Only the applicable client-side security controls apply:

- **No secrets or credentials:** Never store API keys, tokens, or private configuration in source files or shipped bundles.
- **XSS-safe lesson rendering:** Zone 3 (`MockBrowser`) and code/narrative views must render from typed React components and structured descriptors—never pass raw unescaped strings into `dangerouslySetInnerHTML` or `eval()`.
- **Safe `localStorage` handling:** Wrap all `localStorage` reads/writes (theme, completed lesson IDs, recent lessons) in `try/catch` blocks and validate parsed JSON shapes against fallback defaults so corrupted storage cannot crash the app.
- **Dependency hygiene:** Keep runtime dependencies minimal and audit packages cleanly before production builds (`npm audit`).
- **Static hosting headers:** When deploying to Vercel/Netlify/static hosts, avoid inline scripts where unnecessary and keep external font/asset URLs strictly HTTPS.
