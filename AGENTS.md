# Repository Guidelines

## Project Structure & Modules

Flow-Board is a JavaScript MERN application using ES modules. The Vite/React client is in `client/`: pages and styles in `src/pages/`, reusable UI in `src/components/`, TanStack Query hooks in `src/hooks/`, API handling in `src/lib/`, authentication state in `src/store/`, and shared helpers and query keys in `src/utils/`. Static assets live in `client/public/`. The Express/Mongoose API is in `server/src/`, organized by `routes/`, `controllers/`, `models/`, `schemas/`, `middleware/`, and `config/`. The dashboard supports team listing, search, summaries, and creation. Team detail pages support board listing/creation and member addition, role updates, removal, and leaving a team. Board detail pages support column creation, inline column renaming, column deletion, card listing, card creation, inline card-description editing, and card deletion. The board page owns page-level state, `BoardSection` owns board column/card drag dispatch and column loading/rendering, `ColumnCard` owns its cards and inline column rename state, and `TaskCard` owns inline card-description editing. Board DnD uses dnd-kit: columns are sortable, cards are sortable within column contexts, and card drag-over handling can transfer cards between columns. Column, board-section, and task-card components keep their component-specific styles in adjacent CSS files. Card dates use Day.js. Board mutations invalidate the affected board data, team board-list summary, and dashboard team summary; move mutations invalidate their affected column/card caches and the server touches `Board.updatedAt` and `Team.updatedAt` for board-content changes. No automated test suite is configured.

## Build, Test & Development

- `npm run dev --prefix client` starts the Vite development server.
- `npm run build --prefix client` creates the production client build.
- `npm run lint --prefix client` runs ESLint on client source.
- `npm run dev --prefix server` starts the API with nodemon.
- `npm start` starts the API with Node.
- `npm run build` at the repository root installs client and server dependencies, then builds the client.

The server's `npm test` script is a placeholder and exits with an error; do not treat it as a test suite. Run the client build and lint commands when validating relevant client changes.

## Coding Style & Naming

Use ES module `import`/`export` syntax. Follow surrounding naming: `.js` for server modules, `.jsx` for React components, PascalCase components/models, camelCase functions/variables, and hyphenated CSS classes. Keep dependencies in the client or server manifest and update lockfiles with them. Use TanStack Query for server-backed client data. Use the shared query keys in `client/src/utils/queryKeys.js`; keep query and cache-update keys consistent and preserve their hierarchy rather than introducing per-hook key factories. Use Zustand selectors directly with `useAuthStore` for reactive store data in components and pages. Use `useAuthStore.getState()` for imperative reads and actions that should not subscribe the component or cause rerenders, including in event handlers and mutation callbacks. Order Express middleware as parsers, routes, not-found handler, then error handler; forward errors and preserve `(err, req, res, next)`.

Reusable server utilities belong in `server/src/utils/`; controllers should import separate helpers for board timestamp updates, team timestamp updates, position renormalization, and API response formatting. Keep controller functions focused on request/response orchestration.

Board components use adjacent component styles: `ColumnCard.css` and `TaskCard.css`. Card descriptions are edited inline by activating the displayed description; cards use `useCreateCard`, `useCards`, `useUpdateCard`, `useDeleteCard`, and move hooks for server-backed behavior. Use `useMoveColumn` for column neighbor payloads and `useMoveCard` for source/target column and neighboring-card payloads. Board drag handlers should distinguish column and card drag items through dnd-kit drag metadata, and optimistic card-cache transfers should remain consistent with mutation rollback and settlement invalidation. Use Day.js for card date formatting.

## Testing Guidelines

No test framework or coverage requirement is configured. For client changes, run lint and build as appropriate. For server changes, review affected routes and validation; if tests are added later, name them for the endpoint behavior or case.

## Commits & Pull Requests

Recent commits use short, imperative, lowercase summaries (for example, `add ...`, `update ...`). Keep each commit focused. Pull requests should describe the behavior change, note relevant validation commands and results, link related issues when available, and include screenshots for visible UI changes.

## Configuration & Security

Load server environment variables with `dotenv/config`. Keep secrets out of version control; document required variable names in the README and use placeholders only in any `.env.example` file. Refresh tokens use HTTP-only cookies; preserve cookie and authentication handling when changing sessions.
