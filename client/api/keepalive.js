// Daily health check of the API and its database, scheduled in vercel.json.
export default async function handler(request, response) {
  const api = process.env.VITE_API_URL || "https://prepwise-ai-backend-a16j.onrender.com";
  try {
    const health = await fetch(`${api}/health`, { signal: AbortSignal.timeout(100000) });
    response.status(health.ok ? 200 : 502).json({ api: health.status });
  } catch {
    response.status(502).json({ api: "unreachable" });
  }
}
