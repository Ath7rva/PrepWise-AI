# PrepWise AI

AI Interview Platform: a mock interview preparation system that generates role specific questions, evaluates every answer and tracks progress over time.

**Live demo:** https://prep-wise-ai-opal.vercel.app

## Features

* Job plans: paste a job description to get the likely interview rounds, the skills compared with your resume, and a readiness score
* Interview rounds: screening, technical, behavioural and system design, each with its own questions
* Interview room with a speaking interviewer, voice answers, live pace and filler word tracking
* Follow up questions based on the candidate's answer
* Coding round: JavaScript and Python with tests that run in the browser, and an AI code review
* Question library with feedback on single answers, and a retry list for weak interview answers
* Reports with scores, delivery analysis, model answers, PDF export and public share links
* Resume upload as PDF, read in the browser
* Optional proctored mode with a local camera preview and tab switch tracking
* Email accounts and a demo workspace with optional sample data
* Light and dark themes

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, CodeMirror, Axios |
| Code execution | Web Workers, Pyodide |
| Backend | Node.js, Express, JSON Web Tokens, Zod |
| Answer analysis | Python |
| Database | MongoDB with Mongoose |
| AI | Llama 3.3 70B (questions) and DeepSeek (evaluation) and Inworld TTS-2 (interviewer voice) through OpenRouter |
| Hosting | Vercel (frontend and Python service), Render (API), MongoDB Atlas |

## Architecture

```
React client  >  Express API  >  MongoDB
                     |
                     +>  Language model (questions and evaluation)
                     +>  Python service (answer analysis)
```

The API requests the evaluation and the analysis in parallel. Model output is validated against a schema before it is stored, and the overall score is calculated on the server.

## Project structure

```
client/src/pages        Home, Dashboard, Jobs, Interview, Practice, Coding, Reports
client/src/data         Question library and coding problems with tests
client/src/lib          API client, hooks, PDF export
client/api/analyze.py   Python answer analysis service
server/controllers      Request handling for accounts, interviews and reports
server/services         Language model, analysis, scoring and demo workspace
server/models           User, Job, Session, Attempt and Submission schemas
```

## API

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/demo` | Open a demo workspace |
| POST | `/api/interviews/questions` | Generate interview questions |
| POST | `/api/interviews/speech` | Speak a question |
| POST | `/api/interviews/follow-up` | Ask a follow up about an answer |
| POST | `/api/interviews` | Evaluate answers and create a report |
| GET | `/api/home` | Dashboard data |
| GET, POST | `/api/jobs` | List jobs or create a plan from a job description |
| GET, PATCH, DELETE | `/api/jobs/:id` | Read, update or delete a job |
| GET | `/api/practice` | Practice progress and retry list |
| POST | `/api/practice/attempts` | Get feedback on one answer |
| POST | `/api/practice/submissions` | Review a coding solution |
| POST, DELETE | `/api/sessions/:id/share` | Create or remove a public link |
| GET | `/api/shared/:shareId` | Read a shared report |
| GET, PUT | `/api/auth/resume` | Read or save the resume text |
| GET | `/api/sessions` | List reports |
| GET | `/api/sessions/summary` | Dashboard statistics |
| GET | `/api/sessions/:id` | Read one report |
| POST, DELETE | `/api/sessions/samples` | Add or remove sample data in the demo |
| DELETE | `/api/sessions/:id` | Delete a report |
| GET | `/health` | API and database status |

## Getting started

```bash
cd server
cp .env.example .env
npm install
npm run dev

cd ../client
npm install
npm run dev
```

The client runs on http://localhost:5173 and the API on http://localhost:5000.

## Tests

```bash
cd server && npm test
python -m unittest discover -s tests
cd client && npm run lint && npm run build
```
