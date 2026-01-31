const API_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta";

export type GeminiRequest = {
  model: string;
  prompt: string;
  system?: string;
  temperature?: number;
  maxOutputTokens?: number;
};

export type GeminiResponse = {
  text: string;
};

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY.");
  }

  return {
    apiKey,
    translateModel:
      process.env.GEMINI_TRANSLATE_MODEL || "gemini-3-flash-preview",
    summaryModel:
      process.env.GEMINI_SUMMARY_MODEL || "gemini-3-pro-preview",
  };
}

export async function generateGeminiText(
  request: GeminiRequest
): Promise<GeminiResponse> {
  const { apiKey } = getGeminiConfig();
  const { model, prompt, system, temperature = 0.2, maxOutputTokens = 2048 } =
    request;
  const combinedPrompt = system ? `${system}\n\n${prompt}` : prompt;

  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: combinedPrompt }],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens,
    },
  };

  const response = await fetch(
    `${API_ENDPOINT}/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `Gemini request failed (${response.status}): ${message.slice(0, 200)}`
    );
  }

  const data = await response.json();
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((part: { text?: string }) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini response was empty.");
  }

  return { text };
}

