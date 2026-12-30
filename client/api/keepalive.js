// Runs once a day from vercel.json. The health check queries MongoDB, so the free
// Atlas cluster never looks inactive and never gets paused (that broke login once).
export default async function handler(request, response) {
  const api = process.env.VITE_API_URL || "https://prepwise-ai-backend-a16j.onrender.com";
  try {
    const health = await fetch(`${api}/health`, { signal: AbortSignal.timeout(100000) });
    response.status(health.ok ? 200 : 502).json({ api: health.status });
  } catch {
    response.status(502).json({ api: "unreachable" });
  }
}
