const axios = require("axios");
const { AiUnavailable } = require("./ai");

/** Speech models in order of preference. Both offer the same voice. */
const MODELS = ["inworld/inworld-tts-2", "inworld/inworld-tts-2-flash"];
const VOICE = "Ashley";

/** Turn a question into natural speech. Returns MP3 audio. */
async function synthesize(text) {
  for (const model of MODELS) {
    try {
      const { data, headers } = await axios.post(
        "https://openrouter.ai/api/v1/audio/speech",
        { model, voice: VOICE, input: text, response_format: "mp3" },
        { timeout: 15000, responseType: "arraybuffer", headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` } }
      );
      if (data.length && String(headers["content-type"]).startsWith("audio/")) return Buffer.from(data);
      console.error("voice_model_failed", model, headers["content-type"]);
    } catch (error) {
      console.error("voice_model_failed", model, error.response?.status || error.code || error.name);
    }
  }
  throw new AiUnavailable("The interviewer voice is not available right now.");
}

module.exports = { synthesize };
