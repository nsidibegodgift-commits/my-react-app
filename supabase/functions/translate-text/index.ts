
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ALLOWED_LANGUAGES = [
  "en-NG",
  "ha",
  "yo",
  "ig",
  "pcm"
];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
}

function findTranslatedText(value: unknown): string | null {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findTranslatedText(item);
      if (found) return found;
    }
  }

  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;

    const preferredKeys = [
      "translatedText",
      "translated_text",
      "translation",
      "translations",
      "text",
      "output",
      "content"
    ];

    for (const key of preferredKeys) {
      if (obj[key] !== undefined) {
        const found = findTranslatedText(obj[key]);
        if (found) return found;
      }
    }
  }

  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response(
      { error: "Only POST requests are allowed." },
      405
    );
  }

  try {
    const apiKey = Deno.env.get("VOCALISTIC_API_KEY");

    if (!apiKey) {
      return response(
        { error: "VOCALISTIC_API_KEY is missing in Supabase." },
        500
      );
    }

    const { text, sourceLang, targetLang } = await req.json();

    if (
      typeof text !== "string" ||
      !text.trim() ||
      !ALLOWED_LANGUAGES.includes(sourceLang) ||
      !ALLOWED_LANGUAGES.includes(targetLang)
    ) {
      return response(
        { error: "Invalid translation request." },
        400
      );
    }

    if (sourceLang === targetLang) {
      return response({ translatedText: text });
    }

    // Create a translation job.
    const createResponse = await fetch(
      "https://api.vocalistic.ai/v1/translations",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          source: sourceLang,
          target: targetLang,
          texts: [text]
        })
      }
    );

    const createData = await createResponse.json();

    if (!createResponse.ok) {
      console.error(
        "Vocalistic job creation failed:",
        createResponse.status,
        createData
      );

      return response(
        { error: "Vocalistic could not create the translation job." },
        502
      );
    }

    const jobId = createData.id;

    if (!jobId) {
      return response(
        { error: "Vocalistic did not return a job ID." },
        502
      );
    }

    let jobData = createData;

    // Check the job until it finishes.
    for (let attempt = 0; attempt < 20; attempt++) {
      if (jobData.status === "succeeded") break;

      if (
        ["failed", "cancelled", "expired"].includes(jobData.status)
      ) {
        return response(
          { error: "The Vocalistic translation job did not succeed." },
          502
        );
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const jobResponse = await fetch(
        `https://api.vocalistic.ai/v1/jobs/${encodeURIComponent(jobId)}`,
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`
          }
        }
      );

      jobData = await jobResponse.json();

      if (!jobResponse.ok) {
        console.error(
          "Vocalistic job check failed:",
          jobResponse.status,
          jobData
        );

        return response(
          { error: "Could not check the Vocalistic translation job." },
          502
        );
      }
    }

    if (jobData.status !== "succeeded") {
      return response(
        { error: "Translation is taking too long. Please try again." },
        504
      );
    }

    const translatedText = findTranslatedText(jobData.result);

    if (!translatedText) {
      console.error(
        "Translation succeeded, but result format was not recognized:",
        JSON.stringify(jobData.result)
      );

      return response(
        {
          error: "Translation completed, but we need to identify the result format.",
          result: jobData.result
        },
        502
      );
    }

    return response({ translatedText });

  } catch (error) {
    console.error("LIDA translation error:", error);

    return response(
      { error: "An unexpected translation error occurred." },
      500
    );
  }
});
