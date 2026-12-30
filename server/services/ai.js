const axios = require("axios");

/** Thrown when the model gives no usable answer. The API turns it into a 503. */
class AiUnavailable extends Error {}

const models = () =>
  (process.env.AI_MODELS || "deepseek/deepseek-chat,openai/gpt-oss-120b")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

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
 * Ask for JSON and check it against a schema before anyone sees it.
 * Tries each configured model once. There is no canned answer to hide a failure.
 */
async function askForJson({ system, user, schema, maxTokens = 3000 }) {
  for (const model of models()) {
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
          timeout: 55000,
          headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
        }
      );
      return schema.parse(parseJson(response.data.choices[0].message.content));
    } catch (error) {
      console.error("ai_model_failed", model, error.response?.status || error.name);
    }
  }
  throw new AiUnavailable("The AI interviewer did not answer. Please try again.");
}

module.exports = { askForJson, AiUnavailable };
