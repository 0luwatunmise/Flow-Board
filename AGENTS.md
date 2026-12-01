# Project guidance

## Project overview and current progress

- This is a JavaScript MERN application. The repository uses ES modules (`"type": "module"`); use `import` and `export` syntax.
- The client is a React application built with Vite. It has login and registration forms, public and protected route guards, session restoration and access-token refresh, a dashboard, and a board page. Zustand stores authentication state, and Axios handles API requests.
- The server is an Express application backed by MongoDB through Mongoose. It connects to MongoDB, parses JSON and cookies, configures CORS in development, and uses centralized error handling.
- Authentication endpoints support registration, login, refresh, logout, and fetching the current user. Refresh tokens use HTTP-only cookies; access tokens are returned to the client.
- Team endpoints support team creation and listing, member management, role updates, and leaving a team. Board endpoints support listing, retrieval, creation, and deletion. Column and card endpoints support column and card management, including moving cards and reordering columns.
- Mongoose models exist for users, teams, boards, columns, and cards. Zod schemas and validation middleware cover authentication, board, column, card, and team-member requests. Middleware handles authentication, team-role authorization, and board access.
- Socket.IO dependencies are present, but socket initialization and real-time features are not implemented. The server has no configured automated test suite; its `test` script is a placeholder.

## Project layout

```text
client/
├── public/                 # Static assets
└── src/
    ├── components/         # Public and protected route guards
    ├── lib/                # Axios API client and refresh handling
    ├── pages/              # Login, register, dashboard, and board screens and styles
    ├── store/              # Zustand authentication state
    ├── App.jsx             # Client routes and session restoration
    └── index.css           # Global styles

server/
└── src/
    ├── config/             # MongoDB connection
    ├── controllers/        # Authentication, team, board, column, and card handlers
    ├── errors/             # Reusable application errors
    ├── middleware/         # Authentication, authorization, validation, and error handling
    ├── models/             # Mongoose user, team, board, column, and card models
    ├── routes/             # Authentication, team, board, column, and card API routes
    ├── schemas/            # Zod request validation schemas
    ├── services/           # Service layer (currently unimplemented)
    ├── utils/               # Shared utilities (currently unimplemented)
    └── app.js              # Express middleware, route registration, DB connection, and startup
```

## Implementation conventions

- Keep client and server dependencies in their respective `package.json` files and keep lockfiles in sync when changing dependencies.
- Load server environment variables with `dotenv/config`. Keep secrets in local `.env` files; do not commit them. `.env.example` may document required variable names without secret values.
- Register Express middleware in `server/src/app.js` in request order: parsers and shared middleware first, routes next, then not-found handling and the centralized error handler last.
- Forward route and controller errors to Express error middleware. Preserve the four-argument error-handler signature `(err, req, res, next)`.
- Use the existing `http-status-codes` dependency for HTTP status constants and return JSON API errors consistently.
- Follow the existing naming style in the surrounding directory; use `.js` for server modules and `.jsx` for React components containing JSX.
- Use hyphens in CSS class names; do not use double underscores (`__`).
- Do not use ARIA attributes in client markup; remove existing ARIA attributes when editing the project.
- Read authentication state and actions through `useAuthStore.getState()` across the client instead of calling the store hook with a selector.

## Common commands

- `npm run dev --prefix client` — start the Vite development server.
- `npm run build --prefix client` — build the client.
- `npm run lint --prefix client` — lint the client.
- `npm run dev --prefix server` — start the server with nodemon.
- `npm start` — start the server through the root package script.

The server `test` script is a placeholder; no automated test suite is configured.
