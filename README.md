# OneDesk — Citizen Complaint Management System

> > **Live demo:** [onedesk-47od.onrender.com](https://onedesk-47od.onrender.com)

A full-stack MERN application that lets citizens file civic complaints (water, electricity, roads, sanitation, etc.), routes them to the correct municipal department,
and lets departments track and resolve them — with an AI layer that independently verifies whether a complaint was routed to the right department.

---

## Features

* **Role-based accounts** — Citizens and Departments register and log in separately, each with their own profile and dashboard.
* **JWT authentication** with bcrypt password hashing and httpOnly cookies.
* **Complaint submission** with address details and photo evidence uploads, stored directly in MongoDB as base64-encoded data.
* **AI-powered department verification (Gemini)** — Every submitted complaint is independently classified by Gemini using both the complaint text and the uploaded photo (multimodal). If the AI's suggested department differs from what the citizen selected, the department dashboard flags the mismatch so nothing is silently miscategorized.

* **Department dashboard** — Search and filter complaints by status, view AI verification results, and update complaint status:

  * Pending
  * In Progress
  * Resolved

---

## Tech Stack

### Frontend

* React
* React Router
* React Hook Form
* Tailwind CSS
* Recharts

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

### AI

* Google Gemini API
* `@google/genai`
* Multimodal text + image classification

### Authentication

* JWT
* bcrypt
* httpOnly cookies

---

## Project Structure

```text
OneDesk-Citizen-complaint-management-system/
│
├── backend/
│   ├── controllers/          # Authentication and business logic
│   ├── models/               # Mongoose schemas
│   │   ├── User
│   │   ├── Citizen
│   │   ├── Department
│   │   └── Complaint
│   │
│   ├── routes/               # API routes
│   │   ├── citizen
│   │   ├── department
│   │   └── user
│   │
│   ├── middlewares/          # Authentication middleware
│   ├── utils/                # File upload handling and AI classifier
│   └── app.js                # Express application entry point
│
├── frontend/
│   └── src/
│       ├── components/       # React components
│       │   ├── forms
│       │   ├── dashboards
│       │   └── auth
│       │
│       └── App.jsx           # Main React component
│
├── .gitignore
└── README.md
```

---

## Setup

### Prerequisites

Make sure you have the following installed/configured:

* [Node.js](https://nodejs.org/)
* A MongoDB Atlas cluster or local MongoDB installation
* A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey))

---

## Backend Setup

Open a terminal and run:

```bash
cd backend
npm install
cp .env.example .env
npm start
```

After copying `.env.example` to `.env`, fill in your own values.

### Required `.env` Variables

```env
PORT=3000
JWT_KEY=your_jwt_secret
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

> **Important:** Never commit your actual `.env` file, MongoDB connection string, JWT secret, or Gemini API key to GitHub.

---

## Frontend Setup

Open another terminal and run:

```bash
cd frontend
npm install
npm run dev
```

The dev server proxies `/api` to the backend on port 3000 (see `frontend/vite.config.js`), so keep `PORT=3000` in `backend/.env`. Open http://localhost:5173.

---

## Deployment

The app deploys as **one service**: Express serves the API under `/api` and also the built React app, so the browser sees a single origin and the httpOnly login cookie works without CORS or cross-site cookie settings.

- **Database:** MongoDB Atlas (free M0 cluster)
- **Host:** Render (Docker, see `Dockerfile` and `render.yaml`)
- **Secrets** (`MONGODB_URI`, `JWT_KEY`, `GEMINI_API_KEY`) are set in the Render dashboard, never committed.
- To fill an empty database with departments and demo data, run `npm run seed` in `backend/` with `MONGODB_URI` set. **It deletes all existing data first.**

---

## How the Application Works

The basic complaint workflow is:

```text
Citizen
   │
   ▼
Submit Complaint
   │
   ├── Complaint Text
   ├── Address Details
   └── Photo Evidence
   │
   ▼
Backend / Express API
   │
   ├── Authentication
   ├── Validation
   └── Complaint Processing
   │
   ▼
MongoDB
   │
   ▼
Gemini AI Verification
   │
   ├── Complaint Text
   └── Uploaded Photo
   │
   ▼
AI Department Classification
   │
   ▼
Department Dashboard
   │
   ├── View Complaint
   ├── View AI Verification
   ├── Search / Filter
   └── Update Status
   │
   ▼
Pending → In Progress → Resolved
```

---

## Authentication & Authorization

OneDesk uses:

* **JWT** for authentication
* **bcrypt** for password hashing
* **httpOnly cookies** for storing authentication information
* Authentication middleware for protecting backend routes

Citizens and Departments have separate registration, login, and dashboard flows.

---

## AI Department Verification

OneDesk uses the **Google Gemini API** to independently verify the department selected for a complaint.

The AI receives:

1. Complaint description
2. Uploaded photo

Gemini then classifies the complaint and suggests the appropriate department.

The system compares the AI's suggested department with the department selected by the citizen.

```text
Citizen Selected Department
            │
            ▼
       Complaint
            │
            ▼
      Gemini AI
      /       \
     /         \
Text           Image
     \         /
      \       /
       ▼     ▼
   AI Classification
            │
            ▼
   Compare Departments
            │
      ┌─────┴─────┐
      │           │
    Match      Mismatch
      │           │
      ▼           ▼
   Normal       Flag for
   Review       Department
```

### Retry and Backoff

The AI integration includes retry-with-backoff handling for temporary failures such as:

* Rate limits
* Temporary service outages
* Transient API failures

This helps prevent temporary AI service issues from blocking complaint submission.

---

## Complaint Status Flow

Departments can update complaint status through the following stages:

```text
Pending
   ↓
In Progress
   ↓
Resolved
```

The department dashboard provides options to search, filter, review AI verification results, and update complaint status.

---

## Notes / Known Limitations

* **Admin role:** An Admin role exists in the data model but does not yet have a dedicated signup flow or dashboard. This is planned for a future version.
* **Photo storage:** Photo evidence is currently stored as base64-encoded data directly in MongoDB rather than using a dedicated object storage service. This is a reasonable tradeoff for a project at this scale, but a dedicated object store would be more suitable for high image volumes in production.
* **AI dependency:** Complaint verification depends on the availability of the Gemini API. Retry-with-backoff is implemented to handle transient failures.

---

## Future Improvements

Potential improvements for future versions include:

* Dedicated Admin dashboard
* More granular role-based permissions
* Stronger route-level authorization
* Dedicated cloud object storage for complaint images
* Improved AI-based complaint classification
* Notification system for complaint status updates
* Production-grade monitoring and logging
* Scalable deployment architecture

---

## License

This project was built as a personal/academic project.
