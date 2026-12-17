# InterviewAI – AI-Powered Interview Preparation System

InterviewAI is a full-stack web application designed to help college students, fresh graduates, and job seekers prepare for technical interviews through timed mock interview sessions, NLP-based answer evaluation, performance analytics, interview history tracking, and PDF resume skill-gap analysis.

## Features

- **Landing, Pricing, About & Contact Pages:** Responsive midnight-navy dark theme with informational pricing plans (`₹0`, `₹499`, `₹899` per month — informational for this academic project), project overview, and MongoDB-backed contact inquiry form.
- **Authentication & Authorization:** Account registration and login using `bcrypt` password hashing and JSON Web Tokens (JWT), with protected API routes and optional Google/GitHub OAuth 2.0 integration via environment variables.
- **Candidate Dashboard:** Real-time statistics aggregated directly from MongoDB (`Total Mock Interviews`, `Average Score`, `Categories Practised`, `Questions Answered`), overall progress ring, active session resume cards, and recent history.
- **Six Curated Interview Categories:**
  1. Frontend Developer
  2. Backend Developer
  3. Python Developer
  4. Data Analyst
  5. Machine Learning
  6. Cybersecurity
  Each category includes 10 seeded questions across Beginner, Intermediate, and Advanced difficulty levels (60 curated questions total).
- **Timed Mock Interview Simulator:** Question counter, countdown timer (with automatic answer submission when time expires), contextual hint drawer, word/character counter, question progress dots, and Previous/Next navigation.
- **NLP Answer Review & AI Feedback:** Python FastAPI evaluation engine combining stem-aware concept matching, TF-IDF cosine similarity (`scikit-learn`), completeness scoring, matched/missing concepts, strengths, suggested improvements, and a recommended sample answer.
- **Performance Analysis & History:** Category-wise performance progress bars, correct/partially correct/incorrect breakdown, derived strengths and areas to improve, plus filterable history table (category, date, score) with detailed modal inspection.
- **PDF Resume Analysis:** Secure PDF upload validation (extension, MIME type, 5 MB limit, `%PDF-` signature), `pypdf` text extraction, technical skill extraction, role-specific missing skill detection, experience/project highlights, and an approximate skill-match readiness indicator.
- **Profile & Settings:** Editable candidate profile (name, roll number, college, phone, location, target career track, technical interests), interview timer/question-count preferences, and password update.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Flexbox, Grid, Container Queries, `@property` progress rings), Vanilla JavaScript, Fetch API |
| **Backend** | Node.js, Express.js, REST APIs, Multer, Helmet, CORS |
| **Database** | MongoDB, Mongoose |
| **Authentication** | JSON Web Tokens (JWT), `bcrypt` |
| **AI/ML Service** | Python, FastAPI, `scikit-learn` (TF-IDF + cosine similarity), `pypdf` |

---

## Project Structure

```text
AI/
├── frontend/
│   ├── index.html               # Page 1: Landing Page
│   ├── login.html               # Page 2a: Login
│   ├── register.html            # Page 2b: Registration
│   ├── dashboard.html           # Page 3: Candidate Dashboard
│   ├── categories.html          # Page 4: Category Selection
│   ├── interview.html           # Page 5: Mock Interview Simulator
│   ├── feedback.html            # Page 6: Answer Review & AI Feedback
│   ├── performance.html         # Page 7: Performance Analysis
│   ├── history.html             # Page 8: Interview History
│   ├── resume-analysis.html     # Page 9: Resume Analysis
│   ├── profile.html             # Page 10: Profile & Settings
│   ├── pricing.html             # Page 11: Pricing (Informational)
│   ├── about.html               # Page 12: About InterviewAI
│   ├── contact.html             # Page 13: Contact / Support
│   ├── css/
│   ├── js/
│   └── assets/
├── backend/
│   ├── config/                  # Environment & MongoDB connection
│   ├── controllers/             # Auth, Interview, Performance, Feedback, Resume, Profile, Contact
│   ├── middleware/              # JWT protection, Multer PDF validation, Centralized errors
│   ├── models/                  # User, Question, Session, Feedback, Resume, ContactMessage
│   ├── routes/                  # Modular Express routers
│   ├── seeds/                   # Database question bank seed script
│   ├── services/                # Python AI microservice bridge + fallback
│   ├── tests/                   # Node built-in API integration tests
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── ai-service/
│   ├── evaluator/               # Modular NLP answer evaluation engine
│   ├── resume/                  # pypdf extraction & role skill-gap analyzer
│   ├── tests/                   # Pytest suite
│   ├── app.py
│   └── requirements.txt
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ (tested with v24.19.0)
- **Python** 3.10+ (tested with 3.14.5)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** cluster URI

### 1. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and update the values:

```bash
cp backend/.env.example backend/.env
```

Key variables in `backend/.env`:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/interviewai` (or your MongoDB Atlas SRV connection string)
- `JWT_SECRET=<strong-random-hex-secret>`
- `AI_SERVICE_URL=http://127.0.0.1:8001`
- `CORS_ORIGINS=http://localhost:5000,http://127.0.0.1:5000` (add your Netlify URL in production)

Optional environment variables (leave blank if unused; features behave transparently when unconfigured):
- **Google OAuth:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
- **GitHub OAuth:** `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`
- **SMTP Email & Support Info:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SUPPORT_EMAIL`, `SUPPORT_PHONE`, `SUPPORT_LOCATION`

### 2. Install & Seed the Backend

```bash
cd backend
npm install
npm run seed
```

### 3. Install & Start the Python AI/ML Service

```bash
cd ai-service
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8001
```

### 4. Start the Backend Server (and Local Frontend)

In a second terminal:

```bash
cd backend
npm start
```

The Node.js backend serves the REST API at `http://localhost:5000/api` and the static frontend at `http://localhost:5000`.

### 5. Standalone Frontend Hosting (Netlify / Static Server)

When hosting `frontend/` separately on Netlify:
1. Set the `Publish directory` in Netlify to `frontend`.
2. Configure `<meta name="api-base-url" content="https://your-backend-host.example.com/api">` in the HTML `<head>` (or define `window.INTERVIEWAI_CONFIG = { API_BASE_URL: 'https://your-backend-host.example.com/api' }` before `js/config.js`).
3. Add your Netlify domain to `CORS_ORIGINS` and `FRONTEND_URL` in `backend/.env`.

---

## Running Tests

### Python AI/ML Service Tests (`pytest`)

```bash
cd ai-service
.\.venv\Scripts\python.exe -m pytest -v
```

### Backend REST API Integration Tests (`node --test`)

Ensure MongoDB and the Python AI service (`port 8001`) are running, then run:

```bash
cd backend
npm test
```

---

## REST API Endpoints Summary

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/oauth/status`, `POST /api/auth/google`, `GET /api/auth/google/start`, `POST /api/auth/github`, `GET /api/auth/github/start`, `POST /api/auth/forgot-password`
- **Interview:** `GET /api/interview/categories`, `POST /api/interview/start-session`, `GET /api/interview/session/:id`, `POST /api/interview/session/:id/complete`, `GET /api/interview/question/:id`, `POST /api/interview/submit-answer`, `GET /api/interview/history`
- **Performance & Feedback:** `GET /api/performance`, `GET /api/feedback/:id`
- **Resume:** `POST /api/resume/upload`, `GET /api/resume/result`
- **Profile:** `PUT /api/profile/update` (alias `PUT /api/update-profile`), `PUT /api/profile/password`
- **Contact & Health:** `GET /api/contact/config`, `POST /api/contact`, `GET /api/health`
