import { MAX_INPUT_CHARS } from "~/lib/schema";

export const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20MB
export const MAX_PDF_PAGES = 60;

export type PdfExtractErrorCode = "wrong_type" | "too_large" | "encrypted" | "no_text" | "corrupt";

export type PdfExtractResult =
  | {
      ok: true;
      text: string;
      pageCount: number;
      pagesRead: number;
      charsExtracted: number;
      truncatedByChars: boolean;
      truncatedByPages: boolean;
    }
  | { ok: false; code: PdfExtractErrorCode; message: string };

/**
 * Runs entirely in the browser (pdf.js + its worker are dynamically
 * imported here, never in server code) so raw PDF bytes never leave
 * the client — only the extracted text is sent to /api/generate,
 * reusing all existing input validation and error handling.
 */
export async function extractPdfText(file: File): Promise<PdfExtractResult> {
  const looksLikePdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!looksLikePdf) {
    return { ok: false, code: "wrong_type", message: "Please upload a PDF file." };
  }
  if (file.size > MAX_PDF_BYTES) {
    return {
      ok: false,
      code: "too_large",
      message: `PDF is too large (max ${MAX_PDF_BYTES / (1024 * 1024)}MB).`,
    };
  }

  const [pdfjsLib, workerUrlModule] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlModule.default;

  let doc: Awaited<ReturnType<typeof pdfjsLib.getDocument>["promise"]>;
  try {
    const buffer = await file.arrayBuffer();
    doc = await pdfjsLib.getDocument({ data: buffer }).promise;
  } catch (err) {
    if (err instanceof Error && err.name === "PasswordException") {
      return {
        ok: false,
        code: "encrypted",
        message: "This PDF is password-protected. Remove the password and try again.",
      };
    }
    return {
      ok: false,
      code: "corrupt",
      message: "Couldn't read this PDF. It may be corrupted — try re-exporting it, or paste the text directly.",
    };
  }

  const pageCount = doc.numPages;
  const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES);
  const parts: string[] = [];

  for (let i = 1; i <= pagesToRead; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    parts.push(pageText.trim());
  }

  const fullText = parts.join("\n\n").replace(/[ \t]+/g, " ").trim();

  if (fullText.length < 10) {
    return {
      ok: false,
      code: "no_text",
      message: "No readable text found in this PDF — it may be scanned images. Try a text-based PDF, or paste the notes directly.",
    };
  }

  const truncatedByChars = fullText.length > MAX_INPUT_CHARS;

  return {
    ok: true,
    text: truncatedByChars ? fullText.slice(0, MAX_INPUT_CHARS) : fullText,
    pageCount,
    pagesRead: pagesToRead,
    charsExtracted: fullText.length,
    truncatedByChars,
    truncatedByPages: pagesToRead < pageCount,
  };
}
