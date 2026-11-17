# Project guidance

## Project overview and current progress

- This is a JavaScript MERN application. Use JavaScript and JSX; do not introduce TypeScript files, TypeScript configuration, or TypeScript-only tooling.
- The repository uses ES modules (`"type": "module"`). Use `import` and `export` syntax.
- The client is a React application built with Vite. At present it is a starter scaffold with a placeholder `App` component; board UI and client flows are not implemented.
- The server is an Express application backed by MongoDB through Mongoose. It currently connects to the database and sets up shared middleware and centralized error handling.
- Initial Mongoose models exist for users, teams, boards, columns, and cards. Zod schemas exist for registration and login request bodies. API routes, controllers, and authentication flows have not been implemented.
- Socket.IO dependencies are present, but socket initialization and real-time features are not implemented.

## Project layout

```text
client/
├── public/                 # Static assets
└── src/                    # React entry point, placeholder app, and global styles

server/
└── src/
    ├── config/             # MongoDB connection
    ├── errors/             # Reusable application errors
    ├── middleware/         # Validation and centralized error handling
    ├── models/             # Mongoose User, Team, Board, Column, and Card models
    ├── schemas/            # Zod request validation schemas
    └── app.js              # Express middleware setup, DB connection, and startup
```

## Implementation conventions

- Keep client and server dependencies in their respective `package.json` files and keep lockfiles in sync when changing dependencies.
- Load server environment variables with `dotenv/config`. Keep secrets in local `.env` files; do not commit them. `.env.example` may document required variable names without secret values.
- As routes are added, register Express middleware in `server/src/app.js` in request order: parsers and shared middleware first, routes next, then not-found handling and the centralized error handler last.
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
