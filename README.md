# Backend API

A production-ready Node.js backend built with TypeScript, Express.js, and PostgreSQL.

## Features

- **TypeScript** - Type-safe development
- **Express.js** - Fast, minimalist web framework
- **PostgreSQL** - Robust relational database
- **TypeORM** - Powerful ORM for database operations
- **Environment Variables** - Secure configuration management
- **ESLint & Prettier** - Code quality and formatting
- **Modular Architecture** - Organized folder structure

## Project Structure

```
src/
├── config/          # Configuration files (database, environment)
├── controllers/     # Route controllers
├── middleware/      # Custom middleware (error handling, logging)
├── migrations/      # Database migrations
├── models/          # TypeORM entities (database models)
├── routes/          # Route definitions
├── services/        # Business logic
├── subscribers/     # TypeORM subscribers
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── app.ts           # Express app setup
└── server.ts        # Server bootstrap
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials and other configuration.

4. Create your PostgreSQL database:
   ```sql
   CREATE DATABASE myproject_db;
   ```

## Development

Run the development server with hot-reload:
```bash
npm run dev
```

## Production

Build the project:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

## Scripts

- `npm run dev` - Start development server with hot-reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert the last migration
- `npm run migration:show` - Show migration status

## API Endpoints

### Health Check
- `GET /` - API status
- `GET /api/health` - Health check with database connection test

### Authentication

#### Sign Up
- **POST** `/api/auth/signup`
- **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "ADMIN" // Optional: "OWNER" or "ADMIN" (default: "ADMIN")
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "user": {
        "id": "uuid",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "ADMIN",
        "isSync": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      },
      "token": "jwt-token"
    }
  }
  ```

#### Login
- **POST** `/api/auth/login`
- **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "user": {
        "id": "uuid",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "ADMIN",
        "isSync": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      },
      "token": "jwt-token"
    }
  }
  ```

**Note:** Password hashes are never exposed in API responses.

### Buildings (OWNER only)

All building endpoints require JWT authentication and OWNER role.

#### Create Building
- **POST** `/api/buildings`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "name": "Office Building A",
    "address": "123 Main Street, City, State 12345",
    "description": "A modern office building" // Optional
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "ownerId": "uuid",
      "name": "Office Building A",
      "address": "123 Main Street, City, State 12345",
      "description": "A modern office building",
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

#### Get Buildings
- **GET** `/api/buildings`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "uuid",
        "ownerId": "uuid",
        "name": "Office Building A",
        "address": "123 Main Street, City, State 12345",
        "description": "A modern office building",
        "isSync": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "count": 1
  }
  ```

**Note:** Users can only access buildings they own. Ownership is validated automatically.

### Floors (OWNER only)

All floor endpoints require JWT authentication and OWNER role.

#### Create Floor
- **POST** `/api/floors`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "buildingId": "uuid",
    "floorNumber": 1,
    "floorName": "Ground Floor",
    "colorCode": "#FF5733" // Optional, hex color code
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "buildingId": "uuid",
      "floorNumber": 1,
      "floorName": "Ground Floor",
      "colorCode": "#FF5733",
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

#### Get Floors by Building
- **GET** `/api/buildings/:id/floors`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "uuid",
        "buildingId": "uuid",
        "floorNumber": 1,
        "floorName": "Ground Floor",
        "colorCode": "#FF5733",
        "isSync": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "count": 1
  }
  ```

**Note:** 
- Users can only create floors for buildings they own
- Users can only view floors for buildings they own
- Floor numbers must be unique within a building
- Floors are returned sorted by floor number (ascending)

### Blueprint Elements (OWNER only)

All blueprint element endpoints require JWT authentication and OWNER role.

#### Create Blueprint Element
- **POST** `/api/blueprint-elements`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "floorId": "uuid",
    "type": "ROOM",
    "name": "Conference Room A",
    "x": 10.5,
    "y": 20.3,
    "width": 15.0,
    "height": 12.0,
    "isLandmark": true,
    "qrCodeId": "QR123456" // Optional
  }
  ```
- **Type values:** `ROOM`, `OBJECT`, `CHECKPOINT`
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "floorId": "uuid",
      "type": "ROOM",
      "name": "Conference Room A",
      "x": 10.5,
      "y": 20.3,
      "width": 15.0,
      "height": 12.0,
      "isLandmark": true,
      "qrCodeId": "QR123456",
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

#### Get Blueprint Elements by Floor
- **GET** `/api/floors/:id/blueprint`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "uuid",
        "floorId": "uuid",
        "type": "ROOM",
        "name": "Conference Room A",
        "x": 10.5,
        "y": 20.3,
        "width": 15.0,
        "height": 12.0,
        "isLandmark": true,
        "qrCodeId": "QR123456",
        "isSync": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "count": 1
  }
  ```

**Note:** 
- Users can only create blueprint elements for floors they own (through building ownership)
- Users can only view blueprint elements for floors they own
- Coordinates (x, y) must be non-negative numbers
- Dimensions (width, height) must be positive numbers
- Elements are returned sorted by creation date (ascending)

### Visitor Cards (OWNER only)

All visitor card endpoints require JWT authentication and OWNER role.

#### Create Visitor Card
- **POST** `/api/visitor-cards`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "buildingId": "uuid",
    "purpose": "Meeting with client",
    "destinationElementId": "uuid", // Optional, blueprint element ID
    "expiresAt": "2024-12-31T23:59:59.000Z", // Optional, ISO 8601 date string
    "isActive": true // Optional, default: true
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "buildingId": "uuid",
      "purpose": "Meeting with client",
      "destinationElementId": "uuid",
      "expiresAt": "2024-12-31T23:59:59.000Z",
      "isActive": true,
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

#### Get Visitor Card by ID
- **GET** `/api/visitor-cards/:id`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "buildingId": "uuid",
      "purpose": "Meeting with client",
      "destinationElementId": "uuid",
      "expiresAt": "2024-12-31T23:59:59.000Z",
      "isActive": true,
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

**Note:** 
- Users can only create visitor cards for buildings they own
- Users can only view visitor cards for buildings they own
- If destination element is provided, it must belong to the specified building
- Expires at must be a future date if provided
- Visitor cards are automatically set to active by default

### Visitor Permissions (OWNER only)

All visitor permission endpoints require JWT authentication and OWNER role.

#### Create Visitor Permission
- **POST** `/api/visitor-permissions`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "visitorCardId": "uuid",
    "allowLocationChange": true,
    "allowHelpRequest": true,
    "allowReNavigation": false,
    "allowFeedback": true
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "visitorCardId": "uuid",
      "allowLocationChange": true,
      "allowHelpRequest": true,
      "allowReNavigation": false,
      "allowFeedback": true,
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

**Note:** 
- Users can only create permissions for visitor cards they own (through building ownership)
- Each visitor card can only have one set of permissions (one-to-one relationship)
- All permission fields are optional and default to `false` if not provided
- If permissions already exist for a visitor card, a 409 conflict error will be returned

### Visit Sessions (OWNER only)

All visit session endpoints require JWT authentication and OWNER role.

#### Start Visit Session
- **POST** `/api/visit-sessions/start`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "visitorCardId": "uuid",
    "startLocationId": "uuid" // Optional, blueprint element ID
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "visitorCardId": "uuid",
      "startLocationId": "uuid",
      "currentLocationId": "uuid",
      "status": "ACTIVE",
      "isSync": false,
      "startedAt": "2024-01-01T00:00:00.000Z",
      "endedAt": null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

#### Get Visit Session by ID
- **GET** `/api/visit-sessions/:id`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "visitorCardId": "uuid",
      "startLocationId": "uuid",
      "currentLocationId": "uuid",
      "status": "ACTIVE",
      "isSync": false,
      "startedAt": "2024-01-01T00:00:00.000Z",
      "endedAt": null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

**Note:** 
- Users can only start/view visit sessions for visitor cards they own (through building ownership)
- Visitor card must be active and not expired to start a session
- Only one active non-demo session can exist per visitor card at a time
- If start location is provided, it must belong to the visitor card's building
- Status values: `ACTIVE`, `COMPLETED`, `CANCELLED`
- When a session starts, `currentLocationId` is initially set to `startLocationId`
- `startedAt` is automatically set when the session is created

#### Start Demo Session
- **POST** `/api/visit-sessions/demo/start`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "buildingId": "uuid",
    "startLocationId": "uuid" // Optional, blueprint element ID
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "visitorCardId": null,
      "startLocationId": "uuid",
      "currentLocationId": "uuid",
      "status": "ACTIVE",
      "isSync": false,
      "isDemo": true,
      "startedAt": "2024-01-01T00:00:00.000Z",
      "endedAt": null,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "message": "Demo session started - data will not be persisted"
  }
  ```

**Note:** 
- Demo sessions do not require a visitor card
- Demo sessions are clearly marked with `isDemo: true`
- Demo sessions follow the same navigation flow as regular visitor sessions
- Demo sessions are excluded from sync operations
- Demo session data is not persisted for production use

#### Get Visit Steps by Session
- **GET** `/api/visit-sessions/:id/steps`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "uuid",
        "visitSessionId": "uuid",
        "stepOrder": 1,
        "instruction": "Go to the reception desk",
        "completed": false,
        "isSync": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "count": 1
  }
  ```

**Note:** 
- Users can only view visit steps for sessions they own (through building ownership)
- Steps are returned ordered by `stepOrder` (ascending)
- Each step tracks its completion status

### Help Requests (OWNER only)

All help request endpoints require JWT authentication and OWNER role.

#### Create Help Request
- **POST** `/api/help-requests`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "visitSessionId": "uuid",
    "message": "I need assistance finding the conference room"
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "visitSessionId": "uuid",
      "message": "I need assistance finding the conference room",
      "status": "PENDING",
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

**Note:** 
- Users can only create help requests for visit sessions they own (through building ownership)
- Status values: `PENDING`, `IN_PROGRESS`, `RESOLVED`, `CANCELLED`
- Help requests are automatically set to `PENDING` status when created
- Message must be non-empty and not exceed 5000 characters

### Feedback (OWNER only)

All feedback endpoints require JWT authentication and OWNER role.

#### Create Feedback
- **POST** `/api/feedback`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "visitSessionId": "uuid",
    "rating": 5,
    "comment": "Great experience! Very helpful navigation system." // Optional
  }
  ```
- **Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "uuid",
      "visitSessionId": "uuid",
      "rating": 5,
      "comment": "Great experience! Very helpful navigation system.",
      "isSync": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
  ```

**Note:** 
- Users can only create feedback for visit sessions they own (through building ownership)
- Rating must be an integer between 1 and 5 (1 = poor, 5 = excellent)
- Comment is optional and must not exceed 2000 characters if provided

### Mobile Sync (OWNER only)

All sync endpoints require JWT authentication and OWNER role.

#### Push Sync
- **POST** `/api/sync/push`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "records": [
      {
        "id": "uuid",
        "entityType": "buildings",
        "data": {
          "name": "Updated Building Name",
          "address": "Updated Address"
        }
      }
    ]
  }
  ```
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "synced": 1,
      "total": 1,
      "errors": []
    }
  }
  ```

**Supported Entity Types:** `buildings`, `floors`, `blueprintElements`, `visitorCards`, `visitorPermissions`, `visitSessions`, `visitSteps`, `helpRequests`, `feedback`

#### Pull Sync
- **GET** `/api/sync/pull`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "buildings": [],
      "floors": [],
      "blueprintElements": [],
      "visitorCards": [],
      "visitorPermissions": [],
      "visitSessions": [],
      "visitSteps": [],
      "helpRequests": [],
      "feedback": []
    }
  }
  ```

**Note:** 
- Push sync accepts records with `is_sync = true` and marks them as `is_sync = false` after successful sync
- Pull sync returns all records with `is_sync = false` that belong to the authenticated user
- All records are validated for ownership before syncing
- Maximum 100 records can be synced per push request
- Records are returned ordered by `updatedAt` (most recent first)

## Database & TypeORM

This project uses TypeORM for database operations. The connection is initialized automatically when the server starts.

### Using TypeORM

**Get a repository:**
```typescript
import { getRepository } from './config/database';
import { Example } from './models/Example.entity';

const exampleRepository = getRepository(Example);
const examples = await exampleRepository.find();
```

**Direct DataSource access:**
```typescript
import AppDataSource from './config/database';

const results = await AppDataSource.query('SELECT * FROM examples');
```

### Creating Entities

Entities are defined in `src/models/` with the `.entity.ts` extension. See `Example.entity.ts` for a reference implementation.

### Migrations

TypeORM migrations are stored in `src/migrations/`. Schema auto-sync is disabled for production safety.

**Run migrations:**
```bash
npm run migration:run
```

**Revert last migration:**
```bash
npm run migration:revert
```

**Check migration status:**
```bash
npm run migration:show
```

**Create a new migration:**
```bash
npm run migration:generate src/migrations/YourMigrationName
```

### Users Table

The project includes a `users` table migration with the following schema:
- `id` (UUID, primary key)
- `name` (string)
- `email` (unique string)
- `password_hash` (string)
- `role` (enum: OWNER, ADMIN)
- `is_sync` (boolean, default: false)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

## Environment Variables

See `.env.example` for all available environment variables.

**Important:** Change `JWT_SECRET` to a strong, random string in production!

## License

ISC
