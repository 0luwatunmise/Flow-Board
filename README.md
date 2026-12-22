# Flow Board

Flow Board is a JavaScript MERN application for organizing work with teams, boards, columns, and cards. The client supports account registration and login, session restoration, a searchable team dashboard, team detail pages, member management, board management, and board column/card management. The API provides board, column, and card endpoints, including card movement.

## Features

- Account registration and login with short-lived access tokens and HTTP-only refresh-token cookies
- Protected client routes and automatic access-token refresh
- Team dashboard with searchable teams and team, board, and ownership summaries
- Team detail pages with board listings, member addition, role updates, member removal, and leave-team flow
- Board creation from team pages
- Board detail pages with column creation, inline column renaming, and column deletion
- Card creation, description editing, deletion, creator avatars, and card loading states
- Drag-and-drop column ordering and card reordering/movement across columns
- Card descriptions support inline editing by clicking or keyboard-focusing the description
- Card creation dates are formatted with Day.js
- Board, column, and card changes refresh the team board-card update time
- Board, column, and card changes refresh the team activity shown on the dashboard
- Board, column, and card API endpoints, including column and card movement
- Board drag-and-drop behavior is implemented with dnd-kit
- Request validation with Zod and MongoDB persistence with Mongoose
- Client data fetching and caching with TanStack Query

Socket.IO dependencies and a Vite proxy are present, but real-time collaboration is not currently implemented.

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
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` | Public or authenticated as appropriate |
| Teams | `GET/POST /teams`, `POST /teams/:teamId/members`, `PATCH/DELETE /teams/:teamId/members/:userId`, `POST /teams/:teamId/leave` | Authenticated; membership and role rules apply per action |
| Boards | `GET/POST /teams/:teamId/boards`, `GET/DELETE /teams/:teamId/boards/:boardId` | Team members can read; owner/admin required for create and delete |
| Columns | `GET/POST /teams/:teamId/boards/:boardId/columns`, `PATCH/DELETE /teams/:teamId/boards/:boardId/columns/:columnId`, `PATCH /teams/:teamId/boards/:boardId/columns/:columnId/move` | Team members can read; owner/admin required for changes |
| Cards | `GET/POST /teams/:teamId/boards/:boardId/columns/:columnId/cards`, `PATCH/DELETE /teams/:teamId/boards/:boardId/cards/:cardId`, `PATCH /teams/:teamId/boards/:boardId/cards/:cardId/move` | Authenticated team members |

Protected API requests use `Authorization: Bearer <access-token>`. The refresh token is stored in an HTTP-only cookie.

## Project structure

```text
Flow-Board/
├── client/
│   ├── public/            # Static assets
│   └── src/
│       ├── components/    # Navigation, route guards, team/dashboard cards, and dialogs
│       │   └── board/     # Board columns, task cards, and board dialogs
│       ├── hooks/         # TanStack Query data hooks
│       ├── lib/           # Axios API client
│       ├── pages/         # Authentication, dashboard, and board/team screens
│       ├── store/         # Authentication state
│       └── utils/         # Shared helpers and query-key definitions
├── server/
│   └── src/
│       ├── config/        # MongoDB connection
│       ├── controllers/   # API request handlers
│       ├── errors/        # HTTP error types
│       ├── middleware/    # Authentication, authorization, and validation
│       ├── models/        # Mongoose models
│       ├── routes/        # Express routes
│       ├── schemas/       # Zod request schemas
│       └── utils/         # Shared formatting and board/card helpers
├── AGENTS.md
└── README.md
```

## Scripts

| Location | Command | Description |
| --- | --- | --- |
| `client/` | `npm run dev` | Start the Vite development server |
| `client/` | `npm run build` | Build the client into `client/dist/` |
| `client/` | `npm run lint` | Run ESLint on client source |
| `client/` | `npm run preview` | Preview a production client build |
| `server/` | `npm run dev` | Start the API with nodemon |
| Repository root | `npm start` | Start the API with Node.js |
| Repository root | `npm run build` | Install client/server dependencies and build the client |

There is no configured server test suite. The server's `npm test` command is a placeholder and exits with an error.
