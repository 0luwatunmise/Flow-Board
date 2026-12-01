# Flow Board

Flow Board is a MERN application in active development. The repository currently contains the initial React/Vite client scaffold and an Express/Mongoose server foundation for a collaborative board application.

## Current progress

- The client has a Vite entry point, global stylesheet, and a placeholder `App` component. The board interface and client-side flows are not implemented yet.
- The server connects to MongoDB and configures JSON parsing, cookies, development CORS, and centralized error handling.
- Mongoose models have been started for users, teams, boards, columns, and cards. Registration and login request schemas are also defined.
- API routes, controllers, authentication flows, and real-time collaboration are not implemented yet. Socket.IO packages are present, but the server and client do not currently initialize sockets.
- The server expects `MONGO_URI` in the environment. Authentication-related model code also expects `JWT_SECRET` and `JWT_LIFETIME`.

## Project layout

```text
Flow-Board/
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── errors/
│   │   │   └── bad-request.js
│   │   ├── middleware/
│   │   │   ├── error-handler.js
│   │   │   └── validate.js
│   │   ├── models/
│   │   │   ├── Board.js
│   │   │   ├── Card.js
│   │   │   ├── Column.js
│   │   │   ├── Team.js
│   │   │   └── User.js
│   │   ├── schemas/
│   │   │   └── validation-schemas.js
│   │   └── app.js
│   ├── package.json
│   └── package-lock.json
├── AGENTS.md
├── package.json
└── README.md
```

## Requirements

- Node.js and npm
- A MongoDB connection string

Create a local environment file for the server configuration, for example `server/.env`:

```dotenv
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/flow-board
JWT_SECRET=replace-with-a-long-random-secret
JWT_LIFETIME=1d
```

Keep real secrets out of version control. The server loads environment variables with `dotenv/config`.

## Getting started

Install client and server dependencies:

```sh
npm install --prefix client
npm install --prefix server
```

Start the client development server:

```sh
npm run dev --prefix client
```

Start the API server in development mode:

```sh
npm run dev --prefix server
```

The client runs on Vite's default local address (`http://localhost:5173`). The API uses port `5001` by default and requires a reachable MongoDB instance.

## Available scripts

| Location | Command | Purpose |
| --- | --- | --- |
| `client/` | `npm run dev` | Start Vite in development mode |
| `client/` | `npm run build` | Build the client into `client/dist/` |
| `client/` | `npm run lint` | Run ESLint on the client |
| `client/` | `npm run preview` | Preview a production client build |
| `server/` | `npm run dev` | Start the API with nodemon |
| repository root | `npm start` | Start the API with Node.js |
| repository root | `npm run build` | Install both app dependencies and build the client |

There is no configured server test suite yet.
