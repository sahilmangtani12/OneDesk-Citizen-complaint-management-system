const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const DEPARTMENTS = [
  "Water Supply",
  "Electricity",
  "Roads",
  "Sanitation",
  "Waste Management",
  "Public Safety",
  "Health",
  "Other",
];

function buildClassificationPrompt(title, description, hasImage) {
  return `
You are verifying which municipal department a citizen civic complaint actually belongs to.
${hasImage ? "An evidence photo is attached — use it together with the text to make your decision, not just the text alone." : ""}

Valid departments (choose EXACTLY one, spelled exactly as shown):
${DEPARTMENTS.join(", ")}

Return ONLY valid JSON, no extra text, in this exact shape:
{
  "suggestedDepartment": "",
  "reasoning": ""
}

"reasoning" should be ONE short sentence explaining why this department fits${hasImage ? ", mentioning what the photo shows if it influenced your decision" : ""}.

Complaint Title: ${title}
Complaint Description: ${description}
`;
}

const RETRYABLE_STATUS_CODES = [429, 500, 503]; // rate limit / server error / overloaded
const MAX_RETRIES = 2;
const BASE_DELAY_MS = 1000; // 1s, then 2s (exponential backoff)

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err) {
  // Gemini errors sometimes arrive as a JSON string in err.message, e.g.
  // '{"error":{"code":503,"status":"UNAVAILABLE", ...}}'
  try {
    const parsed = JSON.parse(err.message);
    return RETRYABLE_STATUS_CODES.includes(parsed?.error?.code);
  } catch {
    return false;
  }
}

async function callGeminiWithRetry(contents) {
  let lastErr;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents,
      });
    } catch (err) {
      lastErr = err;
      const retryable = isRetryableError(err);
      const isLastAttempt = attempt === MAX_RETRIES;
      if (!retryable || isLastAttempt) throw err;

      const delay = BASE_DELAY_MS * Math.pow(2, attempt); // 1s, 2s
      console.warn(
        `Gemini call failed (attempt ${attempt + 1}/${MAX_RETRIES + 1}), retrying in ${delay}ms:`,
        err.message
      );
      await sleep(delay);
    }
  }
  throw lastErr;
}

/**
 * Classifies a complaint's correct department using Gemini.
 * If an image buffer + mimeType is provided, Gemini analyzes the photo
 * alongside the text (multimodal) instead of text alone.
 * Retries transient failures (rate limits, 5xx/overload) with backoff.
 * Never throws — on any failure it returns a null suggestion so complaint
 * submission is never blocked by an AI/network failure.
 */
async function classifyComplaint(title, description, imageBuffer = null, imageMimeType = null) {
  try {
    const hasImage = Boolean(imageBuffer && imageMimeType);

    const parts = [{ text: buildClassificationPrompt(title, description, hasImage) }];

    if (hasImage) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBuffer.toString("base64"),
        },
      });
    }

    const response = await callGeminiWithRetry([{ role: "user", parts }]);

    const text = response.text;
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("No JSON found in Gemini response");
    }

    const jsonText = text.slice(firstBrace, lastBrace + 1);
    const parsed = JSON.parse(jsonText);

    // Basic validation — never trust AI-generated JSON blindly.
    const department = DEPARTMENTS.includes(parsed.suggestedDepartment)
      ? parsed.suggestedDepartment
      : "Other";
    const reasoning =
      typeof parsed.reasoning === "string" ? parsed.reasoning.slice(0, 300) : "";

    return { suggestedDepartment: department, reasoning, usedImage: hasImage };
  } catch (err) {
    console.error("AI classification failed after retries:", err.message);
    return {
      suggestedDepartment: null,
      reasoning: "AI verification unavailable for this complaint.",
      usedImage: false,
    };
  }
}

module.exports = { classifyComplaint, DEPARTMENTS };