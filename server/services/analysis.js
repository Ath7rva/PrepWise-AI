const axios = require("axios");

const ANALYSIS_URL = () => process.env.ANALYSIS_URL || "https://prep-wise-ai-opal.vercel.app/api/analyze";

/**
 * Delivery metrics for each answer from the Python analysis service.
 * They supplement the AI evaluation, so a failure here never blocks a report.
 */
async function analyzeAnswers(answers) {
  try {
    const { data } = await axios.post(ANALYSIS_URL(), { answers }, { timeout: 10000 });
    return answers.map((_, index) => data.results[index] || undefined);
  } catch (error) {
    console.error("analysis_unavailable", error.response?.status || error.code || error.name);
    return answers.map(() => undefined);
  }
}

module.exports = { analyzeAnswers };
