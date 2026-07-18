# Career Campus Digital Twin Platform

Your AI-powered career intelligence platform — built with React, Node.js, Express, MongoDB, and Anthropic Claude.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Anthropic API key

### Backend
```bash
cd backend
npm install
# Edit .env with your MongoDB URI, JWT secret, and Anthropic API key
node server.js
```
Server runs on `http://localhost:5000`

### Frontend
```bash
cd frontend
npm install
npm start
```
App runs on `http://localhost:3000`

## Environment Variables

Create/edit `backend/.env`:
```
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/career_campus
JWT_SECRET=your_super_secret_jwt_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
PORT=5000
CLIENT_URL=http://localhost:3000
```

## Features

- **🏛 Institutional Mode** — Students & Teachers
- **👤 Personal Mode** — Individual career development
- **🎯 AI Career Prediction** — Claude-powered domain analysis
- **📊 Placement Probability** — SVG gauge visualization
- **📄 AI Resume Builder** — ATS-optimized resume generation
- **💬 Interview Prep** — Domain-specific Q&A with bookmarks
- **🔗 LinkedIn Extractor** — Profile data extraction & merge
- **👨‍🏫 Teacher Dashboard** — Analytics, charts, student management
