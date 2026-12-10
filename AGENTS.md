# Repository Guidelines

## Project Structure & Modules

Flow-Board is a JavaScript MERN application using ES modules. The Vite/React client is in `client/`: pages and styles in `src/pages/`, reusable UI in `src/components/`, TanStack Query hooks in `src/hooks/`, API handling in `src/lib/`, authentication state in `src/store/`, and shared helpers and query keys in `src/utils/`. Static assets live in `client/public/`. The Express/Mongoose API is in `server/src/`, organized by `routes/`, `controllers/`, `models/`, `schemas/`, `middleware/`, and `config/`. The dashboard supports team listing, search, summaries, and creation. Team detail pages support board listing/creation and member addition, role updates, removal, and leaving a team. The board detail client is in progress; the server has board, column, and card APIs, but the client does not yet provide a complete board and card workflow. No automated test suite is configured.

## Build, Test & Development

- `npm run dev --prefix client` starts the Vite development server.
- `npm run build --prefix client` creates the production client build.
- `npm run lint --prefix client` runs ESLint on client source.
- `npm run dev --prefix server` starts the API with nodemon.
- `npm start` starts the API with Node.
- `npm run build` at the repository root installs client and server dependencies, then builds the client.

The server's `npm test` script is a placeholder and exits with an error; do not treat it as a test suite. Run the client build and lint commands when validating relevant client changes.

## Coding Style & Naming

Use ES module `import`/`export` syntax. Follow surrounding naming: `.js` for server modules, `.jsx` for React components, PascalCase components/models, camelCase functions/variables, and hyphenated CSS classes. Keep dependencies in the client or server manifest and update lockfiles with them. Use TanStack Query for server-backed client data. Use the shared query keys in `client/src/utils/queryKeys.js`; keep query and cache-update keys consistent and preserve their hierarchy rather than introducing per-hook key factories. Keep Zustand selectors inside custom hooks in `client/src/hooks/`; components and pages should use those hooks for reactive store data. Use `useAuthStore.getState()` for imperative reads and actions that should not subscribe the component or cause rerenders, including in event handlers and mutation callbacks. Order Express middleware as parsers, routes, not-found handler, then error handler; forward errors and preserve `(err, req, res, next)`.

## Testing Guidelines

No test framework or coverage requirement is configured. For client changes, run lint and build as appropriate. For server changes, review affected routes and validation; if tests are added later, name them for the endpoint behavior or case.

## Commits & Pull Requests

Recent commits use short, imperative, lowercase summaries (for example, `add ...`, `update ...`). Keep each commit focused. Pull requests should describe the behavior change, note relevant validation commands and results, link related issues when available, and include screenshots for visible UI changes.

## Configuration & Security

Load server environment variables with `dotenv/config`. Keep secrets out of version control; document required variable names in the README and use placeholders only in any `.env.example` file. Refresh tokens use HTTP-only cookies; preserve cookie and authentication handling when changing sessions.
