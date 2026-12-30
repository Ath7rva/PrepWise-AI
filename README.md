# PrepWise AI

Mock interviews that mark every answer. Pick a role, answer three or five questions by typing or talking, and get a score, notes and a stronger version of each answer.

**Live demo:** https://prep-wise-ai-opal.vercel.app (press "Try it without an account")

The API runs on a free server that sleeps when idle, so the first request of the day can take up to a minute.

## Try this in three minutes

1. Open the demo. It starts with three sample sessions so the overview is not empty.
2. Press "Practise structure". The next interview aims at your weakest skill.
3. Answer one question well, one badly, and skip the last. Compare the notes.
4. Refresh the page halfway through. Your answers are still there.

## How it works

```
React + Tailwind (Vercel)  >  Express API (Render)  >  MongoDB Atlas
                                     |
                                     +>  OpenRouter language models
```

| Part | What it does |
| --- | --- |
| `client/src/pages` | One file per screen: Home, Auth, Dashboard, Interview, Report, Sessions |
| `client/src/lib/hooks.js` | Loading, demo and dictation logic shared by the pages |
| `server/services/ai.js` | Every model call. Replies must match a Zod schema or they are rejected |
| `server/controllers/interviewController.js` | The interviewer prompts, input limits and scoring |
| `server/services/demo.js` | Private demo accounts that MongoDB deletes after 24 hours |
| `server/test/api.test.js` | API tests against a real in memory MongoDB |

## Decisions worth asking about

* **The model does not do the arithmetic.** It scores each answer. The server clamps the scores, sets skipped answers to zero and averages them.
* **No invented feedback.** If every model in `AI_MODELS` fails, the API returns 503, nothing is saved, and the page keeps your answers for a retry.
* **Candidate text is data, not instructions.** Resume, job description and answers are wrapped in tags, and the prompt tells the model to ignore commands inside them.
* **A health check that checks something.** `/health` pings MongoDB. The old one only proved that Node was running, so a paused database went unnoticed.
* **Camera is optional and stays local.** Exam conditions shows a preview and counts tab switches. An earlier version uploaded webcam pictures, which was slow and unnecessary, so that was removed.
* **Limits per account.** The two routes that cost money are rate limited by user, not by address.

## Limits

* Feedback comes from a language model. Treat it as practice notes, not a hiring decision.
* Dictation uses the browser's speech recognition, which works in Chrome, Edge and Safari. Typing works everywhere.
* Rate limits are kept in memory, which is fine for one server and would need Redis for more.

## Run it locally

```bash
cd server
cp .env.example .env        # MongoDB address, a JWT secret and an OpenRouter key
npm install
npm run dev                 # http://localhost:5000

cd ../client
npm install
npm run dev                 # http://localhost:5173
```

## Tests

```bash
cd server && npm test
cd client && npm run lint && npm run build
```
