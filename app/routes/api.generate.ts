import { env } from "cloudflare:workers";

import type { Route } from "./+types/api.generate";
import { generateStudyPack } from "~/lib/openai.server";
import type { GenerateResult } from "~/lib/schema";

const ERROR_STATUS: Record<Exclude<GenerateResult, { ok: true }>["code"], number> = {
  invalid_input: 400,
  invalid_output: 502,
  timeout: 504,
  rate_limited: 429,
  auth_error: 500,
  upstream_error: 502,
  network_error: 502,
};

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false, code: "invalid_input", message: "Method not allowed" }, { status: 405 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, code: "invalid_input", message: "Request body must be JSON." },
      { status: 400 },
    );
  }

  const input = (body as { input?: unknown })?.input;
  if (typeof input !== "string") {
    return Response.json(
      { ok: false, code: "invalid_input", message: "Missing 'input' string." },
      { status: 400 },
    );
  }

  if (!env.OPENAI_API_KEY) {
    return Response.json(
      { ok: false, code: "auth_error", message: "Server is missing an OpenAI API key." },
      { status: 500 },
    );
  }

  const result = await generateStudyPack(env.OPENAI_API_KEY, input);
  if (result.ok) {
    return Response.json(result, { status: 200 });
  }
  return Response.json(result, { status: ERROR_STATUS[result.code] });
}
