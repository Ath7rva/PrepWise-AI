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
