# Mafia Engine - Game Backend

A production-ready backend for the Mafia game (16-20 players) built with Node.js, Express, Socket.IO, Prisma (Postgres), Docker, MVC structure, and testing framework.

## Game Overview

Mafia is a social deduction game where players are divided into two teams:
- **Mafia** - Try to eliminate villagers
- **Villagers** - Try to identify and eliminate mafia
- **Doctor** - Can protect players at night
- **Angel** - Can protect players at night

## Features

- ✅ **Node.js + Express** - Fast, unopinionated web framework
- ✅ **Socket.IO** - Real-time game events (room creation, role assignment, phase transitions, voting, player state)
- ✅ **Prisma** - Next-generation ORM for PostgreSQL
- ✅ **Docker + Docker Compose** - Containerized development and deployment
- ✅ **MVC Architecture** - Organized code structure (Models, Views, Controllers)
- ✅ **Jest Testing Framework** - Comprehensive test suite
- ✅ **Game Management** - Room creation, player joining, role assignment, phase management
- ✅ **Real-time Updates** - Socket.IO for live game state synchronization

## Prerequisites

- Node.js 18+ 
- Docker and Docker Compose
- PostgreSQL (if running without Docker)

## Quick Start

### Using Docker (Recommended)

1. Clone the repository
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Start the services:
   ```bash
   docker-compose up -d
   ```
4. Run database migrations:
   ```bash
   docker-compose exec app npx prisma migrate dev
   ```

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp env.template .env
   # Edit .env with your database credentials
   ```

3. Set up the database:
   ```bash
   # Start PostgreSQL (or use Docker)
   docker-compose up -d postgres

   # Generate Prisma Client
   npm run prisma:generate

   # Run migrations
   npm run prisma:migrate
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## Project Structure

```
mafia-engine/
├── src/
│   ├── controllers/     # Request handlers (user, room, game)
│   ├── models/          # Data models (user, room, game, player, vote)
│   ├── views/           # Response formatters
│   ├── routes/          # Route definitions
│   ├── socket/          # Socket.IO game event handlers
│   ├── utils/           # Utility functions (room code, role assignment)
│   └── server.js        # Application entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.js          # Database seeding
├── tests/               # Test files
├── docker-compose.yml   # Docker Compose configuration
├── Dockerfile           # Docker image configuration
└── package.json         # Dependencies and scripts
```

## Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## API Endpoints

### Health & Info
- `GET /health` - Health check endpoint
- `GET /api` - API information

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create a new user
- `PUT /api/users/:id` - Update a user
- `DELETE /api/users/:id` - Delete a user

### Rooms
- `POST /api/rooms` - Create a game room
  - Body: `{ name?, userId }`
- `GET /api/rooms/:code` - Get room by code
- `POST /api/rooms/:code/join` - Join a room
  - Body: `{ userId }`

### Games
- `POST /api/games/:roomId/start` - Start a game (requires 16-20 players)
- `POST /api/games/:gameId/phase` - Transition game phase
  - Body: `{ phase: WAITING | DAY | NIGHT | VOTING | ENDED, dayNumber? }`
- `POST /api/games/:gameId/vote` - Submit a vote
  - Body: `{ voterId, targetId?, phase?, dayNumber? }`
- `GET /api/games/:gameId/votes` - Get vote counts
  - Query: `?phase=&dayNumber=`
- `GET /api/games/:gameId/player/:playerId` - Get player state

## Socket.IO Events

### Client → Server Events

- `room:join` - Join a room's socket room
  - Data: `{ roomId }`
- `game:join` - Join a game's socket room
  - Data: `{ gameId }`
- `player:join` - Join player-specific room (for role assignments)
  - Data: `{ playerId }`
- `vote:submit` - Submit a vote via socket
  - Data: `{ gameId, voterId, targetId?, phase?, dayNumber? }`
- `vote:request-counts` - Request vote counts
  - Data: `{ gameId, phase?, dayNumber? }`
- `player:request-state` - Request player state
  - Data: `{ gameId, playerId }`

### Server → Client Events

- `room:created` - Room has been created
  - Data: `{ room }`
- `player:joined` - Player joined a room
  - Data: `{ player, room }`
- `game:started` - Game has started
  - Data: `{ game, phase, dayNumber }`
- `role:assigned` - Role assigned to player (sent only to that player)
  - Data: `{ playerId, role, gameId }`
- `phase:transitioned` - Game phase changed
  - Data: `{ gameId, phase, dayNumber }`
- `vote:submitted` - A vote was submitted
  - Data: `{ vote, gameId }`
- `vote:counts` - Vote counts update
  - Data: `{ gameId, votes, counts, totalVotes }`
- `player:state` - Player state update
  - Data: `{ player, game, alivePlayers }`
- `error` - Error occurred
  - Data: `{ message }`

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Generate coverage report:
```bash
npm run test:coverage
```

## Database Management

### Prisma Studio
Visual database browser:
```bash
npm run prisma:studio
```

### Create a Migration
```bash
npm run prisma:migrate
```

### Reset Database
```bash
npx prisma migrate reset
```

## Environment Variables

Create a `.env` file based on `.env.example`:

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `DATABASE_URL` - PostgreSQL connection string

## Docker Commands

- `docker-compose up -d` - Start all services in background
- `docker-compose down` - Stop all services
- `docker-compose logs -f app` - View application logs
- `docker-compose exec app npm test` - Run tests in container

## License

ISC

