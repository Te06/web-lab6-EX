# Lab 6 repository instructions

## Setup

- Install dependencies with `npm ci`.
- Copy `.env.example` to a local `.env` only when real service access is configured.
- Start the frontend with `npm run dev` and the API with `npm run api` in a second terminal.
- Start the MCP audit server with `npm run mcp` from the repository root.

## Validation

- Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npm run test:e2e` before review.
- Pull requests must pass the same checks in `.github/workflows/ci.yml`.

## Boundaries

- Keep changes within Lab 6 Exercises and Sprints; exclude Homeworks and Bonus Homeworks.
- Never commit credentials, the course PDF, `node_modules`, build output, or `web-lab6-evidence/`.
- Do not claim Firebase, R2, MongoDB, Pusher, or model services are live without successful requests.
- Keep MCP audits read-only. Any future file mutation requires human approval first.
