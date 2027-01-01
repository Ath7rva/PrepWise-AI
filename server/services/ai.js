const axios = require("axios");

/** Thrown when the model gives no usable answer. The API turns it into a 503. */
class AiUnavailable extends Error {}

const LLAMA = "meta-llama/llama-3.3-70b-instruct";
const DEEPSEEK = "deepseek/deepseek-chat";

/** Models for each task, in order of preference. */
const MODELS = {
  questions: [LLAMA, DEEPSEEK],
  followUp: [DEEPSEEK, LLAMA],
  plan: [DEEPSEEK, LLAMA],
  feedback: [DEEPSEEK, LLAMA],
  review: [DEEPSEEK, LLAMA],
  evaluation: [DEEPSEEK, LLAMA],
};

function parseJson(text) {
  const cleaned = text.replace(/```(?:json)?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

/**
 * Request JSON from the language model and validate it against a schema.
 * Models are tried in order. Returns the parsed data and the model that produced it.
 */
async function askForJson({ task, system, user, schema, maxTokens = 3000, timeout = 55000 }) {
  for (const model of MODELS[task]) {
    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model,
          max_tokens: maxTokens,
          temperature: 0.4,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        },
        {
          timeout,
          headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
        }
      );
      return { data: schema.parse(parseJson(response.data.choices[0].message.content)), model };
    } catch (error) {
      console.error("ai_model_failed", model, error.response?.status || error.name);
    }
  }
  throw new AiUnavailable("The AI interviewer did not answer. Please try again.");
}

module.exports = { askForJson, AiUnavailable };
