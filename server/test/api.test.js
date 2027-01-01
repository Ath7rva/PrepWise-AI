const { after, afterEach, before, test, mock } = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = "test-secret";
process.env.OPENROUTER_API_KEY = "test-key";
const app = require("../server");
const Session = require("../models/Session");

let mongo;
before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
afterEach(() => mock.restoreAll());

const metrics = { wordCount: 5, averageSentenceLength: 5, fillerCount: 0, fillers: [], hasExample: false };
const modelSays = (...replies) => {
  let call = 0;
  return mock.method(axios, "post", async (url, body) => {
    if (url.endsWith("/api/analyze")) {
      if (modelSays.analysisDown) throw new Error("down");
      return { data: { results: body.answers.map(({ answer }) => (answer ? metrics : null)) } };
    }
    const reply = replies[Math.min(call++, replies.length - 1)];
    if (reply instanceof Error) throw reply;
    return { data: { choices: [{ message: { content: typeof reply === "string" ? reply : JSON.stringify(reply) } }] } };
  });
};
const review = (score) => ({ score, feedback: "Clear answer.", strengths: [], weaknesses: [], improvements: [], betterAnswer: "A stronger answer." });
const evaluation = (...scores) => ({
  technicalScore: 70, communicationScore: 60, structureScore: 250, problemSolvingScore: "65",
  feedback: "A fair session overall.", strengths: [], weaknesses: [], improvements: [], nextPracticePlan: [],
  questions: scores.map(review),
});
const openDemo = async () => (await request(app).post("/api/auth/demo").expect(201)).body.token;
const as = (token) => ({ Authorization: `Bearer ${token}` });

test("health check asks the database", async () => {
  const { body } = await request(app).get("/health").expect(200);
  assert.equal(body.database, "ok");
});

test("signup, duplicate signup and login", async () => {
  const user = { name: "Asha", email: "Asha@Example.com ", password: "long-enough" };
  await request(app).post("/api/auth/register").send(user).expect(201);
  await request(app).post("/api/auth/register").send(user).expect(409);
  await request(app).post("/api/auth/login").send({ email: "asha@example.com", password: "long-enough" }).expect(200);
  const wrong = await request(app).post("/api/auth/login").send({ email: "asha@example.com", password: "nope" }).expect(401);
  assert.equal(wrong.body.message, "Wrong email or password.");
});

test("login rejects query operators and bad input", async () => {
  await request(app).post("/api/auth/login").send({ email: { $ne: null }, password: "x" }).expect(400);
  await request(app).post("/api/auth/register").send({ name: "A", email: "nope", password: "long-enough" }).expect(400);
  await request(app).post("/api/auth/login").type("json").send("{bad").expect(400);
});

test("each demo visitor gets a private workspace that expires", async () => {
  const [first, second] = [await openDemo(), await openDemo()];
  assert.equal((await request(app).get("/api/sessions").set(as(first)).expect(200)).body.sessions.length, 0);
  await request(app).post("/api/sessions/samples").set(as(first)).expect(201);
  await request(app).post("/api/sessions/samples").set(as(first)).expect(201);
  const { body } = await request(app).get("/api/sessions").set(as(first)).expect(200);
  assert.equal(body.sessions.length, 3);
  assert.ok(body.sessions.every((item) => item.isSample));
  await request(app).get(`/api/sessions/${body.sessions[0]._id}`).set(as(second)).expect(404);
  assert.ok((await Session.findById(body.sessions[0]._id)).expiresAt > new Date());
  await request(app).delete("/api/sessions/samples").set(as(first)).expect(204);
  const { body: summary } = await request(app).get("/api/sessions/summary").set(as(first)).expect(200);
  assert.equal(summary.total, 0);
});

test("sample reports are refused outside the demo", async () => {
  const { body } = await request(app).post("/api/auth/register").send({ name: "Ravi", email: "ravi@example.com", password: "long-enough" }).expect(201);
  await request(app).post("/api/sessions/samples").set(as(body.token)).expect(403);
});

test("every private route needs a token", async () => {
  for (const path of ["/api/sessions", "/api/sessions/summary", "/api/auth/me"]) await request(app).get(path).expect(401);
  await request(app).post("/api/interviews/questions").send({ role: "Dev" }).expect(401);
});

test("evaluation clamps scores, zeroes skipped answers and averages the rest itself", async () => {
  const token = await openDemo();
  modelSays(evaluation(80, 90));
  const { body } = await request(app).post("/api/interviews").set(as(token)).send({
    role: "Frontend Developer",
    answers: [{ question: "What is a closure?", answer: "A function with its scope." }, { question: "What is hoisting?", answer: "" }],
  }).expect(201);
  assert.equal(body.session.questions[1].score, 0);
  assert.match(body.session.questions[1].feedback, /skipped/);
  assert.equal(body.session.questions[0].analysis.wordCount, 5);
  assert.equal(body.session.questions[1].analysis, undefined);
  assert.match(body.session.evaluatedBy, /deepseek/);
  assert.equal(body.session.score, 40);
  assert.equal(body.session.confidenceScore, 100);
  assert.equal(body.session.problemSolvingScore, 65);
});

test("the next model is used when the first one is gone or returns junk", async () => {
  const token = await openDemo();
  const post = modelSays("not json at all", { questions: Array(5).fill("How would you explain REST to a new teammate?") });
  const { body } = await request(app).post("/api/interviews/questions").set(as(token)).send({ role: "Backend Developer" }).expect(200);
  assert.equal(body.questions.length, 5);
  assert.equal(post.mock.callCount(), 2);
});

test("questions are spoken as audio, and a voice outage returns 503", async () => {
  const token = await openDemo();
  const send = () => request(app).post("/api/interviews/speech").set(as(token)).send({ text: "What does an index do?" });
  const post = mock.method(axios, "post", async () => ({ data: Buffer.from("mp3"), headers: { "content-type": "audio/mpeg" } }));
  const { body, headers } = await send().expect(200);
  assert.match(headers["content-type"], /audio\/mpeg/);
  assert.equal(body.toString(), "mp3");
  post.mock.mockImplementation(async () => ({ data: Buffer.from("{}"), headers: { "content-type": "application/json" } }));
  await send().expect(503);
});

test("a follow up is asked about the answer and short answers are refused", async () => {
  const token = await openDemo();
  modelSays({ question: "Why did you choose Redis for that counter?" });
  const send = (answer) => request(app).post("/api/interviews/follow-up").set(as(token)).send({ role: "Developer", question: "How do you limit requests?", answer });
  assert.match((await send("I would keep a counter in Redis for every client.").expect(200)).body.question, /Redis/);
  await send("Redis.").expect(400);
});

test("a report is still created when the analysis service is unavailable", async () => {
  const token = await openDemo();
  modelSays(evaluation(80));
  modelSays.analysisDown = true;
  const { body } = await request(app).post("/api/interviews").set(as(token)).send({
    role: "Developer", answers: [{ question: "What is a closure?", answer: "A function with its scope." }],
  }).expect(201);
  modelSays.analysisDown = false;
  assert.equal(body.session.score, 80);
  assert.equal(body.session.questions[0].analysis, undefined);
});

test("an AI provider outage returns 503 and saves nothing", async () => {
  const token = await openDemo();
  modelSays(new Error("down"));
  await request(app).post("/api/interviews").set(as(token)).send({
    role: "Developer", answers: [{ question: "What is a closure?", answer: "Scope." }],
  }).expect(503);
  const { body } = await request(app).get("/api/sessions").set(as(token));
  assert.equal(body.sessions.length, 0);
});

test("deleting the account removes the sessions and ends the login", async () => {
  const token = await openDemo();
  await request(app).delete("/api/auth/me").set(as(token)).expect(204);
  await request(app).get("/api/sessions").set(as(token)).expect(401);
});

const jobPost = { role: "Backend Developer", company: "Acme", description: "We need someone to build and run Node.js services, design REST APIs and work with PostgreSQL every day in a small team." };
const jobPlan = {
  level: "Intermediate", summary: "They care about API work.", coding: true,
  skills: ["Node.js", "REST", "SQL"].map((name) => ({ name, status: "strong", note: "Shown." })),
  rounds: [{ type: "screening", title: "Screening", focus: "Background and motivation." }, { type: "behavioural", title: "Team fit", focus: "Working with others." }],
};

test("a job becomes interview rounds, and readiness follows the best score of each round", async () => {
  const token = await openDemo();
  const post = modelSays(jobPlan, { questions: ["Why do you want this job?", "Tell me about your background.", "What do you know about us?"] }, evaluation(80));
  await request(app).put("/api/auth/resume").set(as(token)).send({ name: "cv.pdf", text: "Built a Node.js API at Example Ltd." }).expect(204);
  const { body } = await request(app).post("/api/jobs").set(as(token)).send(jobPost).expect(201);
  assert.match(post.mock.calls[0].arguments[1].messages[1].content, /Example Ltd/);
  assert.equal(body.job.usedResume, true);
  const setup = { role: "ignored", jobId: body.job._id, round: "1-screening" };
  await request(app).post("/api/interviews/questions").set(as(token)).send({ ...setup, count: 3 }).expect(200);
  assert.match(post.mock.calls[1].arguments[1].messages[0].content, /recruiter screening/);
  const { body: done } = await request(app).post("/api/interviews").set(as(token)).send({ ...setup, answers: [{ question: "Why do you want this job?", answer: "I like building APIs." }] }).expect(201);
  assert.equal(done.session.role, "Backend Developer");
  const { body: after } = await request(app).get(`/api/jobs/${body.job._id}`).set(as(token)).expect(200);
  assert.deepEqual([after.job.readiness, after.job.rounds[0].best, after.job.rounds[1].best], [40, 80, null]);
  const stranger = await openDemo();
  await request(app).get(`/api/jobs/${body.job._id}`).set(as(stranger)).expect(404);
  await request(app).delete(`/api/jobs/${body.job._id}`).set(as(stranger)).expect(404);
});

test("a plan has one round of each kind and never counts a guess as covered", async () => {
  const token = await openDemo();
  modelSays({
    ...jobPlan,
    skills: [{ name: "Docker", status: "strong", note: "You have likely used it." }, { name: "Node.js", status: "strong", note: "Used in an API." }, { name: "SQL", status: "missing", note: "Not mentioned." }],
    rounds: [{ type: "technical", focus: "APIs." }, { type: "technical", title: "Coding test", focus: "Queries." }],
  });
  const { body } = await request(app).post("/api/jobs").set(as(token)).send(jobPost).expect(201);
  assert.deepEqual(body.job.rounds.map((round) => [round.title, round.focus.length > 0]), [["Technical", true], ["Team fit", true]]);
  assert.equal(body.job.rounds[0].focus, "APIs.");
  assert.deepEqual(body.job.skills.map((skill) => skill.status), ["partial", "strong", "missing"]);
});

test("practice keeps the best score, lists weak interview answers and drops them once improved", async () => {
  const token = await openDemo();
  modelSays(evaluation(30), { score: 50, feedback: "Too thin.", betterAnswer: "A fuller answer here." }, { score: 75, feedback: "Much better.", betterAnswer: "A fuller answer here." });
  const question = "How does an index work?";
  await request(app).post("/api/interviews").set(as(token)).send({ role: "Developer", answers: [{ question, answer: "It is fast." }] }).expect(201);
  const progress = async () => (await request(app).get("/api/practice").set(as(token)).expect(200)).body;
  const answer = () => request(app).post("/api/practice/attempts").set(as(token)).send({ question, answer: "It is a sorted structure." }).expect(201);
  await answer();
  assert.equal((await progress()).retry[0].score, 50);
  await answer();
  const { best, retry } = await progress();
  assert.equal(best[question], 75);
  assert.equal(retry.length, 0);
});

test("a solution that fails tests cannot get a high score", async () => {
  const token = await openDemo();
  modelSays({ score: 95, summary: "Nice code.", time: "O(n)", space: "O(1)" });
  const send = (passed) => request(app).post("/api/practice/submissions").set(as(token)).send({ problem: "first-unique", title: "First", statement: "Find it", language: "python", code: "def first_unique(text): pass", passed, total: 4 }).expect(201);
  assert.equal((await send(1)).body.submission.score, 15);
  assert.equal((await send(4)).body.submission.score, 95);
  const { body } = await request(app).get("/api/practice").set(as(token));
  assert.deepEqual(body.coding["first-unique"], { solved: true, score: 95, attempts: 2 });
});

test("a shared report is public, hides private fields and can be unshared", async () => {
  const token = await openDemo();
  modelSays(evaluation(80));
  const { body } = await request(app).post("/api/interviews").set(as(token)).send({ role: "Developer", resumeText: "secret resume", answers: [{ question: "What is a closure?", answer: "A function with its scope." }] });
  const path = `/api/sessions/${body.session._id}/share`;
  await request(app).post(path).set(as(await openDemo())).expect(404);
  const { body: link } = await request(app).post(path).set(as(token)).expect(200);
  const { body: seen } = await request(app).get(`/api/shared/${link.shareId}`).expect(200);
  assert.equal(seen.session.score, 80);
  assert.doesNotMatch(JSON.stringify(seen), /secret resume|"user"/);
  await request(app).delete(path).set(as(token)).expect(200);
  await request(app).get(`/api/shared/${link.shareId}`).expect(404);
});

test("the home page adds up sample data, and removing it leaves nothing behind", async () => {
  const token = await openDemo();
  await request(app).post("/api/sessions/samples").set(as(token)).expect(201);
  const { body } = await request(app).get("/api/home").set(as(token)).expect(200);
  assert.deepEqual([body.jobs.length, body.interviews, body.problemsSolved, body.activity.length, body.jobs[0].readiness], [1, 3, 1, 8, 26]);
  await request(app).delete("/api/sessions/samples").set(as(token)).expect(204);
  const { body: empty } = await request(app).get("/api/home").set(as(token)).expect(200);
  assert.deepEqual([empty.jobs.length, empty.interviews, empty.activity.length, empty.hasSamples], [0, 0, 0, false]);
});
