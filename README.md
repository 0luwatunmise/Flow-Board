# Flow Board

Flow Board is a MERN application for organizing work with teams, boards, columns, and cards. It is under active development. The client currently includes registration, login, session restoration, a team dashboard, and team creation. The board page is still a placeholder; the server already provides API routes for boards, columns, and cards.

## Features

- Account registration and login with short-lived access tokens and HTTP-only refresh-token cookies
- Protected client routes and automatic access-token refresh
- Team creation and dashboard summaries
- Team membership and role management API
- Board, column, and card API, including card movement
- Request validation with Zod and MongoDB persistence with Mongoose

Socket.IO dependencies are present, but real-time collaboration is not implemented yet.

## Requirements

- Node.js and npm
- A reachable MongoDB instance

## Configuration

Create `server/.env` with the MongoDB connection string and authentication secrets:

```dotenv
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/flow-board
ACCESS_TOKEN_SECRET=replace-with-a-long-random-secret
REFRESH_TOKEN_SECRET=replace-with-another-long-random-secret
```

The server loads this file through `dotenv/config`. `PORT` is optional and defaults to `5001`. Keep real secrets out of version control.

## Getting started

Install dependencies:

```sh
npm install --prefix server
npm install --prefix client
```

Start the API in one terminal:

```sh
npm run dev --prefix server
```

Start the client in another terminal:

```sh
npm run dev --prefix client
```

Open `http://localhost:5173`. Vite proxies `/api` and `/socket.io` requests to `http://localhost:5001` during development. Make sure MongoDB is running and the server environment is configured before starting the API.

## API overview

All API routes are prefixed with `/api`.

| Area | Routes | Access |
| --- | --- | --- |
| Authentication | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me` | Public or authenticated as appropriate |
| Teams | `/teams`, `/teams/:teamId/members`, `/teams/:teamId/leave` | Authenticated team members, depending on action |
| Boards | `/teams/:teamId/boards` | Team members; creating and deleting require owner/admin |
| Columns | `/teams/:teamId/boards/:boardId/columns` | Team members; management actions require owner/admin |
| Cards | `/teams/:teamId/boards/:boardId/columns/:columnId/cards` and `/teams/:teamId/boards/:boardId/cards` | Team members |

Protected API requests use `Authorization: Bearer <access-token>`. The refresh token is stored in an HTTP-only cookie.

## Project structure

```text
Flow-Board/
├── client/
│   ├── public/
│   └── src/
│       ├── components/   # Navigation, route guards, team cards, dialogs
│       ├── lib/          # Axios API client
│       ├── pages/        # Login, registration, dashboard, board placeholder
│       └── store/        # Authentication state
├── server/
│   └── src/
│       ├── config/       # MongoDB connection
│       ├── controllers/  # API request handlers
│       ├── errors/       # HTTP error types
│       ├── middleware/   # Authentication, authorization, validation
│       ├── models/       # Mongoose models
│       ├── routes/       # Express routes
│       └── schemas/      # Zod request schemas
└── README.md
```

## Scripts

| Location | Command | Description |
| --- | --- | --- |
| `client/` | `npm run dev` | Start the Vite development server |
| `client/` | `npm run build` | Build the client into `client/dist/` |
| `client/` | `npm run lint` | Run ESLint on the client |
| `client/` | `npm run preview` | Preview a production client build |
| `server/` | `npm run dev` | Start the API with nodemon |
| Repository root | `npm start` | Start the API with Node.js |
| Repository root | `npm run build` | Install client/server dependencies and build the client |

There is no configured server test suite. The server's `npm test` command is a placeholder.
