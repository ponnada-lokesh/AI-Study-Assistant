import {
  MAX_INPUT_CHARS,
  MIN_INPUT_CHARS,
  STUDY_PACK_JSON_SCHEMA,
  StudyPackSchema,
  type GenerateResult,
} from "~/lib/schema";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4o-mini";
const REQUEST_TIMEOUT_MS = 45_000;

const SYSTEM_PROMPT = `You are a study assistant. Turn the student's notes or topic into a compact study pack: flashcards and multiple-choice questions.

Rules:
- Base everything strictly on the provided material. If the input is just a topic name (not full notes), use your general knowledge of that topic.
- Write 5-8 flashcards covering the most important concepts, each with a concise question and a clear, self-contained answer.
- Write 5-6 multiple-choice questions, each with exactly 4 options and exactly one correct option.
- correctIndex must be the 0-based index into the options array.
- For each MCQ, set "concept" to a short (2-5 word) topic label naming the specific idea it tests (e.g. "Calvin cycle", "Newton's third law"). Reuse the same label across questions that test the same idea so weak areas can be grouped.
- Keep language clear and student-friendly. No markdown, no code fences.
- Return ONLY the JSON object matching the provided schema.`;

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

async function callOnce(
  apiKey: string,
  messages: ChatMessage[],
): Promise<
  | { kind: "ok"; content: string }
  | { kind: "http_error"; status: number }
  | { kind: "timeout" }
  | { kind: "network_error" }
> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.5,
        response_format: {
          type: "json_schema",
          json_schema: STUDY_PACK_JSON_SCHEMA,
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return { kind: "http_error", status: res.status };
    }

    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = body.choices?.[0]?.message?.content;
    if (!content) {
      return { kind: "http_error", status: 502 };
    }
    return { kind: "ok", content };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { kind: "timeout" };
    }
    return { kind: "network_error" };
  } finally {
    clearTimeout(timer);
  }
}

function parseAndValidate(content: string) {
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    return { valid: false as const, error: "not valid JSON" };
  }
  const parsed = StudyPackSchema.safeParse(json);
  if (!parsed.success) {
    return { valid: false as const, error: parsed.error.message };
  }
  return { valid: true as const, data: parsed.data };
}

export async function generateStudyPack(
  apiKey: string,
  userInput: string,
): Promise<GenerateResult> {
  const trimmed = userInput.trim();
  if (trimmed.length < MIN_INPUT_CHARS) {
    return {
      ok: false,
      code: "invalid_input",
      message: `Please provide at least ${MIN_INPUT_CHARS} characters of notes or a clear topic.`,
    };
  }
  const input = trimmed.slice(0, MAX_INPUT_CHARS);

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: `Material:\n\n${input}` },
  ];

  // Up to 2 attempts: the retry either repairs a bad-shape response or
  // recovers from a transient upstream failure (timeout/5xx/429).
  for (let attempt = 1; attempt <= 2; attempt++) {
    const result = await callOnce(apiKey, messages);

    if (result.kind === "ok") {
      const parsed = parseAndValidate(result.content);
      if (parsed.valid) {
        return { ok: true, data: parsed.data };
      }
      if (attempt === 1) {
        messages.push(
          { role: "assistant", content: result.content },
          {
            role: "user",
            content: `That response did not match the required schema (${parsed.error}). Return ONLY a corrected JSON object matching the schema exactly.`,
          },
        );
        continue;
      }
      return {
        ok: false,
        code: "invalid_output",
        message: "The AI returned output that didn't match the expected format after a retry.",
      };
    }

    if (result.kind === "timeout") {
      if (attempt === 1) continue;
      return { ok: false, code: "timeout", message: "The AI took too long to respond. Please try again." };
    }

    if (result.kind === "network_error") {
      if (attempt === 1) continue;
      return { ok: false, code: "network_error", message: "Couldn't reach the AI service. Check your connection and try again." };
    }

    if (result.kind === "http_error") {
      if (result.status === 401 || result.status === 403) {
        return { ok: false, code: "auth_error", message: "AI service rejected the request (invalid API key)." };
      }
      if (result.status === 429) {
        if (attempt === 1) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        return { ok: false, code: "rate_limited", message: "Rate limit reached. Please wait a moment and try again." };
      }
      if (result.status >= 500 && attempt === 1) {
        continue;
      }
      return { ok: false, code: "upstream_error", message: `AI service error (status ${result.status}).` };
    }
  }

  return { ok: false, code: "upstream_error", message: "Unexpected error generating the study pack." };
}
