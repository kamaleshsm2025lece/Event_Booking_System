# Event Management System

A starter MERN application for managing events and participants.

## Requirements
- Node.js 18 or newer
- MongoDB local service or MongoDB Atlas database
- VS Code

## Setup

### 1. Configure the backend
Open a terminal in the project root:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB connection string.

### 2. Start the backend
In the backend terminal:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Start the frontend
Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`.

## API endpoints

- `GET /api/health` - server and database status
- `GET /api/events` - list events
- `POST /api/events` - create an event
- `GET /api/events/:id` - get one event
- `PUT /api/events/:id` - update an event
- `DELETE /api/events/:id` - delete an event
- `GET /api/participants` - list participants
- `POST /api/participants` - add a participant
- `DELETE /api/participants/:id` - delete a participant

## Notes
This is a learning starter project. It does not yet include authentication, event-specific registration, payment processing, email notifications, or deployment configuration. Add authentication and authorization before exposing write APIs publicly.
