import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "https://prepwise-ai-backend-a16j.onrender.com");

// Allows for long AI evaluations and server cold starts.
const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 120000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  const signingIn = /\/auth\/(login|register|demo)/.test(error.config?.url || "");
  if (error.response?.status === 401 && !signingIn) {
    clearSession();
    window.location.assign("/login?expired=1");
  }
  return Promise.reject(error);
});

/** Convert a failed request into a user facing message. */
export function errorMessage(error) {
  const message = error.response?.data?.message;
  if (message) return message;
  if (error.code === "ECONNABORTED") return "The server took too long to answer. Please try again.";
  if (!error.response) return "Could not reach the server. Check your connection and try again.";
  return "Something went wrong on our side. Please try again.";
}

export function getUser() {
  try {
    return localStorage.getItem("token") ? JSON.parse(localStorage.getItem("user")) : null;
  } catch {
    return null;
  }
}

export function saveSession({ token, user }) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("interview");
}

/** Warm up the API as soon as the site loads. */
export const wakeServer = () => fetch(`${API_URL}/health`).catch(() => undefined);

const data = (request) => request.then((response) => response.data);

export const register = (form) => data(api.post("/auth/register", form));
export const login = (form) => data(api.post("/auth/login", form));
export const startDemo = () => data(api.post("/auth/demo"));
export const deleteAccount = () => data(api.delete("/auth/me"));
export const fetchHome = () => data(api.get("/home"));
export const fetchJobs = () => data(api.get("/jobs"));
export const fetchJob = (id) => data(api.get(`/jobs/${id}`));
export const createJob = (job) => data(api.post("/jobs", job));
export const updateJob = (id, changes) => data(api.patch(`/jobs/${id}`, changes));
export const deleteJob = (id) => data(api.delete(`/jobs/${id}`));
export const fetchPractice = () => data(api.get("/practice"));
export const sendAttempt = (attempt) => data(api.post("/practice/attempts", attempt));
export const sendSubmission = (submission) => data(api.post("/practice/submissions", submission));
export const fetchResume = () => data(api.get("/auth/resume"));
export const saveResume = (resume) => data(api.put("/auth/resume", resume));
export const shareSession = (id) => data(api.post(`/sessions/${id}/share`));
export const unshareSession = (id) => data(api.delete(`/sessions/${id}/share`));
export const fetchShared = (shareId) => data(api.get(`/shared/${shareId}`));
export const fetchSessions = () => data(api.get("/sessions"));
export const fetchSession = (id) => data(api.get(`/sessions/${id}`));
export const loadSamples = () => data(api.post("/sessions/samples"));
export const clearSamples = () => data(api.delete("/sessions/samples"));
export const deleteSession = (id) => data(api.delete(`/sessions/${id}`));
export const generateQuestions = (setup) => data(api.post("/interviews/questions", setup));
export const fetchSpeech = (text) => data(api.post("/interviews/speech", { text }, { responseType: "arraybuffer", timeout: 35000 }));
export const askFollowUp = (payload) => data(api.post("/interviews/follow-up", payload, { timeout: 15000 }));
export const evaluateInterview = (payload) => data(api.post("/interviews", payload));
