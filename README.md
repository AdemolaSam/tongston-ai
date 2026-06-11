# Tongston Post API

Backend API for Files & Docs management and AI-assisted post creation.

## Features

- File metadata storage with MongoDB
- Upload moderation states: `upload_initiated`, `scan_in_progress`, `approved`, `rejected`
- Approved-only file retrieval for media recommendations
- AI post generation
- AI hashtag suggestions
- AI media recommendations
- AI request/fallback logging

## Stack

- Node.js
- Express
- TypeScript
- MongoDB / Mongoose
- Zod
- OpenAI-compatible AI client

## Setup

```sh
npm install
```

Create `.env`:

```env
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/tongston-post-api

# Gemini
AI_PROVIDER=gemini
GEMINI_API_KEY=your_key
AI_MODEL=gemini-2.0-flash

# Or OpenAI
# AI_PROVIDER=openai
# OPENAI_API_KEY=your_key
# AI_MODEL=gpt-4o-mini

AI_TIMEOUT_MS=12000
```

For another OpenAI-compatible provider:

```env
AI_PROVIDER=custom
AI_API_KEY=your_key
AI_BASE_URL=https://provider.example.com/v1
AI_MODEL=your-model
```

## Run

```sh
npm run dev
```

Build:

```sh
npm run build
```

Start production build:

```sh
npm start
```

## Main Endpoints

### Files

```txt
GET /api/files
GET /api/files?type=image
GET /api/files?status=approved
GET /api/files/approved
POST /api/files/upload
PATCH /api/files/:id/status
```

### AI

```txt
POST /api/ai/generate-post
POST /api/ai/suggest-hashtags
POST /api/ai/recommend-media
```

## Flow

```txt
User input
  -> API route
  -> Validation
  -> Service logic
  -> MongoDB / AI provider
  -> JSON response
```

OpenAPI/Swagger Documentation at: 
  GET -> /api-docs

Media recommendation first retrieves approved files, then ranks candidates with AI. Rejected or pending files are not returned for recommendations.


## Lambda Simulation

For AWS Lambda simulation, I used a setTimeout plus a random number between 0 and 1. To show an 80% acceptance rate, the random number must be higher than 0.2
(i.e. 20% failure/disapproval rate)
