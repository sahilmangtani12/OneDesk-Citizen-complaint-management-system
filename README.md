# OneDesk — Citizen Complaint Management System

A full-stack MERN application that lets citizens file civic complaints (water, electricity, roads, sanitation, etc.), routes them to the correct municipal department,
and lets departments track and resolve them — with an AI layer that independently verifies whether a complaint was routed to the right department.

## Features

- **Role-based accounts** — Citizens and Departments register and log in separately, each with their own profile and dashboard.
- **JWT authentication** with bcrypt password hashing and httpOnly cookies.
- **Complaint submission** with address details and photo evidence uploads, stored directly in MongoDB (base64-encoded).
- **AI-powered department verification (Gemini)** — every submitted complaint is independently classified by Gemini using both the complaint text *and* the uploaded photo (multimodal). If the AI's suggested department differs from what the citizen selected, the department dashboard flags the mismatch, so nothing is silently miscategorized.
  - Includes retry-with-backoff for transient AI service failures (rate limits, temporary outages) so a busy AI provider never blocks complaint submission.
- **Department dashboard** — search, filter by status, view AI verification results, update complaint status (Pending → In Progress → Resolved).

## Tech Stack

**Frontend:** React, React Router, React Hook Form, Tailwind CSS, Recharts
**Backend:** Node.js, Express, MongoDB (Mongoose)
**AI:** Google Gemini API (`@google/genai`) — multimodal text + image classification
**Auth:** JWT, bcrypt, httpOnly cookies

## Project Structure
oneDesk-main/
├── backend/
│ ├── controllers/ # Auth logic
│ ├── models/ # Mongoose schemas (User, Citizen, Department, Complaint)
│ ├── routes/ # citizen, department, user routes
│ ├── middlewares/ # Auth middleware
│ ├── utils/ # File upload handling, AI classifier
│ └── app.js
└── frontend/
└── src/
├── components/ # React components (forms, dashboards, auth)
└── App.jsx

## Setup

### Prerequisites
- Node.js
- A MongoDB Atlas cluster (or local MongoDB)
- A Google Gemini API key ([aistudio.google.com/apikey](https://aistudio.google.com/apikey))

### Backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values
npm start
```

Required `.env` variables:
PORT=3000
JWT_KEY=your_jwt_secret
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Notes / Known Limitations

- Admin role exists in the data model but doesn't yet have a dedicated signup flow or dashboard — planned next.
- Route-level authorization (ensuring only the correct citizen/department can access their own data) is a work in progress.
- Photo evidence is stored as base64 directly in MongoDB rather than a dedicated object store — a reasonable tradeoff for a project at this scale, but wouldn't be the choice for high image volume in production.

## License

This project was built as a personal/academic project.
