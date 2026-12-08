# SkillPilot AI

**Learn Together. Grow Together. Achieve More.**

SkillPilot AI is a full-stack educational SaaS platform combining Gemini-powered personalized study planning and academic tutoring with a peer-to-peer student skill exchange marketplace.

## Problem Statement

College students often juggle overlapping exam deadlines, unstructured self-study, and limited access to affordable 1-on-1 mentorship in practical skills outside their major. SkillPilot AI bridges both gaps in a single ecosystem: turning exam syllabi into structured daily study plans with an AI academic tutor, while matching students for reciprocal peer skill exchanges.

## Features

1. **Landing Page** — Overview of capabilities, mutual matching showcase, sample student stories, and instant access to registration or Demo Mode.
2. **Authentication & Student Onboarding** — Registration with password strength validation, server-side `scrypt` password hashing, HMAC-signed session tokens, and an isolated Hackathon Demo Mode (`Aayush`, `Rahul`, `Priya`).
3. **Student Dashboard** — Live learning hours, skills taught/learned, study streak, Recharts weekly progress graph, upcoming tasks, incoming exchange requests, and recommended peer matches.
4. **AI Study Planner** — Server-side Gemini integration generating structured JSON study timetables prioritized by student-supplied exam dates, with editable sessions, manual task creation, completion tracking, and progress bar.
5. **AI Learning Assistant** — Multi-mode academic tutor (`Academic Tutor`, `Simple Explanation`, `Revision Notes`, `Practice MCQs`, `Practice Exercises`, `Summarize Material`) with pasted study note support, copyable responses, and persistent conversation history.
6. **SkillSwap Marketplace** — Publish, edit, and remove teaching offers across 10 categories; manage desired learning skills; search, filter, sort, and send exchange requests.
7. **Smart Student Matching** — Deterministic, transparent match percentage engine highlighting mutual exchanges (e.g., Aayush teaching Python ↔ Rahul teaching Graphic Design) with explicit match reasoning.
8. **Connections & Learning Sessions** — Full lifecycle across 5 tabs: Incoming Requests, Sent Requests, Active Connections, Scheduled Sessions, and Completed Sessions.
9. **Learning Resources** — Share verified `http`/`https` learning links, search by category/subject, and bookmark resources.
10. **Achievements & Campus Leaderboard** — Deduplicated points ledger (`+10` study task, `+10` shared resource, `+20` learning session, `+30` teaching session, `+50` 7-day streak), 6 milestone badges, and live rankings.
11. **Student Profile & Analytics** — Inline profile editing, weekly Recharts area analytics, and granular privacy toggles.
12. **Settings** — Light/Dark theme persistence, Demo Mode persona switcher, and demo reset controls.

## Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React, Recharts
- **Backend:** Node.js, Express (`server.ts`)
- **AI Integration:** Google Gemini API (`@google/genai`, `gemini-4-hydrogen`) via server-side API routes
- **Persistence:** Server-side account authentication (`scrypt` + HMAC Bearer tokens) with browser `localStorage` workspace persistence cleanly separated between Demo Mode and Registered Accounts (ready to connect to Firebase Firestore / Auth when provisioned)

## Environment Variables

Create a `.env` file based on `.env.example`:

```bash
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
SESSION_SECRET="optional-random-hex-secret-at-least-16-chars"
```

## Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `GEMINI_API_KEY` in your environment or `.env` file (or via the **Settings > Secrets** panel in AI Studio).
3. Start the full-stack development server on port 3000:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Gemini API Setup

All Gemini API requests run strictly on the server inside `server.ts` (`/api/ai/study-plan` and `/api/ai/chat`). The API key is read from `process.env.GEMINI_API_KEY` and is never exposed to client code. If `GEMINI_API_KEY` is missing, the UI displays a clear configuration message rather than faking AI responses.

## Firebase Setup (Optional Upgrade)

The application currently runs out-of-the-box using local persistence and isolated Demo Mode data. To connect a live Firebase project for cloud Firestore persistence and Google/Email authentication:
1. Create a Firebase project in the Firebase Console and enable Firestore + Authentication.
2. Add your web app config and deploy security rules enforcing document ownership (`request.auth.uid == resource.data.ownerId`), input validation, and PII isolation.
3. Replace the local workspace storage adapter in `src/context/AppContext.tsx` with Firestore `getDocs` / `setDoc` / `updateDoc` calls.

## Production Build & Deployment

```bash
npm run build
NODE_ENV=production npm start
```
