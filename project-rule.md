# Project Rules

- Keep Lab 6 Exercise and Sprint work integrated in one application.
- Use React 19, strict TypeScript, runtime validation, and accessible native controls.
- Keep storage credentials on the server. Never commit secrets, `.env` files, or `web-lab6-evidence/`.
- Use direct signed media uploads; do not add GridFS or obsolete React/Firebase APIs.
- Bound agent loops and require approval before any mutating tool can execute.
- Browser configuration uses only public `VITE_FIREBASE_*` and `VITE_PUSHER_*` values; storage and Firebase Admin secrets stay on the server.
- Local setup: install with `npm ci`; configure service variables only when access is available.
- Before review run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npm run test:e2e`.
- Pull requests must not include Homework, course PDFs, secrets, generated build output, or local evidence.
- Run the configured type, lint, unit, build, and browser checks before claiming they pass.
- Do not include Homework or Bonus Homework deliverables.
