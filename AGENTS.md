# Project guidance

## Project overview

- This is a JavaScript MERN application. Use JavaScript and JSX; do not introduce TypeScript files, TypeScript configuration, or TypeScript-only tooling.
- The repository uses ES modules (`"type": "module"`). Use `import` and `export` syntax.
- The client is a React application built with Vite. The server is an Express API backed by MongoDB through Mongoose.

## Project layout

- `client/src/` — React application code.
- `client/public/` — static client assets.
- `server/src/app.js` — Express application setup and startup.
- `server/src/config/` — server configuration, including the MongoDB connection.
- `server/src/controllers/`, `models/`, `routes/`, `services/`, and `utils/` — server feature modules.
- `server/src/middleware/` — Express middleware, including centralized error handling.
- `server/src/errors/` — reusable application error classes.

## Implementation conventions

- Keep client and server dependencies in their respective `package.json` files and keep lockfiles in sync when changing dependencies.
- Load server environment variables with `dotenv/config`. Keep secrets in local `.env` files; do not commit them. `.env.example` may document required variable names without secret values.
- Register Express middleware in `server/src/app.js` in request order: parsers and shared middleware first, routes next, then not-found handling and the centralized error handler last.
- Forward route and controller errors to Express error middleware. Preserve the four-argument error-handler signature `(err, req, res, next)`.
- Use the existing `http-status-codes` dependency for HTTP status constants and return JSON API errors consistently.
- Follow the existing naming style in the surrounding directory; use `.js` for server modules and `.jsx` for React components containing JSX.

## Common commands

- `npm run dev --prefix client` — start the Vite development server.
- `npm run build --prefix client` — build the client.
- `npm run lint --prefix client` — lint the client.
- `npm run dev --prefix server` — start the server with nodemon.
- `npm start` — start the server through the root package script.

The server package currently has no configured automated test suite.
