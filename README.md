# RecruitMind AI
"AI-Powered Hiring — Resume Analysis, Voice Interviews, Smart Ranking"

RecruitMind AI is a complete, production-grade web application built to streamline the hiring process.

## Setup in 4 Commands

The project is split into `backend` and `frontend`. 
Make sure you have Node.js installed.

1. **Setup Backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```
   > **Note:** Open `backend/.env` and replace `your_api_key_here` with your actual Anthropic API key (`ANTHROPIC_API_KEY`).

2. **Initialize Database:**
   ```bash
   node db/init.js
   ```
   *This creates the SQLite database and seeds it with jobs, seekers, and HR mock data.*

3. **Start Backend Server:**
   ```bash
   npm run dev
   ```
   *Starts the server on http://localhost:5000*

4. **Start Frontend App (In a new terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Starts Vite dev server on http://localhost:5173*

## Demo Credentials

The database initialization script automatically creates standard users you can test with:

**HR / Recruiter Login:**
- **Email:** `hr@recruitmind.com`
- **Password:** `hr123`

**Seeker Login:**
- **Email:** `alice@example.com`
- **Password:** `seeker123`

*(Or you can just register a brand new account from the web UI)*

## Tech Stack
- Frontend: Vite + React Router v6 + Tailwind CSS + Framer Motion
- Backend: Express.js + better-sqlite3
- AI Integration: @anthropic-ai/sdk
- Voice APIs: Native Browser SpeechSynthesis & SpeechRecognition
