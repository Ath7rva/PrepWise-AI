# PrepWise AI

AI Interview Platform: a mock interview preparation system that generates role specific questions, evaluates every answer and tracks progress over time.

**Live demo:** https://prep-wise-ai-opal.vercel.app

## Features

* Role based question generation by level, tech stack, job description and resume
* Interview room with a speaking interviewer, voice answers, live pace and filler word tracking
* Follow up questions based on the candidate's answer
* Voice and text answers, with drafts saved during the interview
* AI evaluation with a score, strengths, gaps, improvements and a model answer for each question
* Answer analysis: length, filler words, sentence length and use of examples
* Dashboard with score trend and a four skill breakdown
* Targeted practice for the weakest skill
* Optional proctored mode with a local camera preview and tab switch tracking
* PDF report export
* Email accounts and a demo workspace with optional sample data
* Light and dark themes

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Recharts, Axios |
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
client/src/pages        Home, Auth, Dashboard, Interview, Reports
client/src/lib          API client, hooks, PDF export
client/api/analyze.py   Python answer analysis service
server/controllers      Request handling for accounts, interviews and reports
server/services         Language model, analysis, scoring and demo workspace
server/models           User and Session schemas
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
