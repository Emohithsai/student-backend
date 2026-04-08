# Backend Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB locally installed OR MongoDB Atlas account
- npm

## Setup Instructions

### 1. Install MongoDB Locally (Windows)
Download and install MongoDB Community Edition from:
https://www.mongodb.com/try/download/community

Run MongoDB service:
```
mongod
```

Or use MongoDB Atlas (Cloud):
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a cluster
- Get your connection string
- Replace `MONGODB_URI` in `.env`

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Configure Environment Variables
Edit `backend/.env` file:
```
MONGODB_URI=mongodb://localhost:27017/student-collab
JWT_SECRET=your_jwt_secret_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

### 4. Start Backend Server
```bash
# Development (with auto-reload)
npm run dev

# OR Production
npm start
```

Server will run on: `http://localhost:5000`

## API Endpoints

### Authentication Routes

#### Register
```
POST /api/auth/register
Body: {
  "fullName": "John Doe",
  "email": "john@college.com",
  "password": "password123",
  "role": "student", // or "admin"
  "college": "ABC College"
}
Response: { token, user }
```

#### Login
```
POST /api/auth/login
Body: {
  "email": "john@college.com",
  "password": "password123"
}
Response: { token, user }
```

#### Get Current User (Protected)
```
GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }
Response: { user object }
```

#### Logout
```
POST /api/auth/logout
Response: { message: "Logout successful" }
```

## Testing with Postman

1. Register a new user via POST `/api/auth/register`
2. Copy the returned token
3. Use it in Authorization header for other requests

## Common Issues

**"MongoDB connection error"**
- Make sure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`

**"Port 5000 already in use"**
- Change PORT in `.env` file
- Or kill the process using port 5000

**"CORS error"**
- Backend CORS is already enabled for all origins
- Make sure frontend calls `http://localhost:5000`

## Database Schema

### User Collection
- `fullName` (String, required)
- `email` (String, unique, required)
- `password` (String, hashed, required)
- `role` (String: 'student' or 'admin')
- `college` (String)
- `createdAt` (Date)
- `updatedAt` (Date)

## Security Notes
- Passwords are hashed using bcryptjs (salt rounds: 10)
- JWT tokens expire after 7 days
- Change `JWT_SECRET` in production
- Use HTTPS in production
