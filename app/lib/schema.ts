import { z } from "zod";

export const MIN_INPUT_CHARS = 20;
export const MAX_INPUT_CHARS = 12_000;

export const FlashcardSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const McqSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
  concept: z.string().min(1),
});

export const StudyPackSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  flashcards: z.array(FlashcardSchema).min(3).max(12),
  mcqs: z.array(McqSchema).min(3).max(10),
});

export type Flashcard = z.infer<typeof FlashcardSchema>;
export type Mcq = z.infer<typeof McqSchema>;
export type StudyPack = z.infer<typeof StudyPackSchema>;

/**
 * Hand-written JSON Schema for OpenAI's structured-output (strict) mode.
 * Intentionally omits length/range keywords (minItems, minimum, etc.) —
 * strict mode's supported subset doesn't reliably enforce them. Those
 * constraints are re-checked with StudyPackSchema after the call.
 */
export const STUDY_PACK_JSON_SCHEMA = {
  name: "study_pack",
  strict: true,
  schema: {
    type: "object",
    properties: {
      title: { type: "string", description: "Short title for this study pack" },
      summary: { type: "string", description: "1-2 sentence summary of the material" },
      flashcards: {
        type: "array",
        items: {
          type: "object",
          properties: {
            question: { type: "string" },
            answer: { type: "string" },
          },
          required: ["question", "answer"],
          additionalProperties: false,
        },
      },
      mcqs: {
        type: "array",
        items: {
          type: "object",
          properties: {
            question: { type: "string" },
            options: {
              type: "array",
              items: { type: "string" },
              description: "Exactly 4 answer options",
            },
            correctIndex: {
              type: "integer",
              description: "Index (0-3) of the correct option",
            },
            explanation: {
              type: "string",
              description: "Brief explanation of the correct answer",
            },
            concept: {
              type: "string",
              description: "Short topic label (2-5 words) this question tests, e.g. 'Calvin cycle'",
            },
          },
          required: ["question", "options", "correctIndex", "explanation", "concept"],
          additionalProperties: false,
        },
      },
    },
    required: ["title", "summary", "flashcards", "mcqs"],
    additionalProperties: false,
  },
} as const;

export type GenerateErrorCode =
  | "invalid_input"
  | "invalid_output"
  | "timeout"
  | "rate_limited"
  | "auth_error"
  | "upstream_error"
  | "network_error";

export type GenerateResult =
  | { ok: true; data: StudyPack }
  | { ok: false; code: GenerateErrorCode; message: string };
