import { useRef, useState } from "react";
import { FileTextIcon, UploadIcon, XIcon, Loader2Icon, AlertTriangleIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import { extractPdfText } from "~/lib/pdf-extract";
import { cn } from "~/lib/utils";

export interface PdfFileMeta {
  name: string;
  pageCount: number;
  pagesRead: number;
  charsExtracted: number;
  truncatedByChars: boolean;
  truncatedByPages: boolean;
}

interface PdfDropzoneProps {
  fileMeta: PdfFileMeta | null;
  onExtracted: (text: string, meta: PdfFileMeta) => void;
  onRemove: () => void;
  disabled?: boolean;
}

export function PdfDropzone({ fileMeta, onExtracted, onRemove, disabled }: PdfDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "extracting" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(file: File) {
    setStatus("extracting");
    setError(null);
    const result = await extractPdfText(file);
    if (!result.ok) {
      setStatus("error");
      setError(result.message);
      return;
    }
    setStatus("idle");
    onExtracted(result.text, {
      name: file.name,
      pageCount: result.pageCount,
      pagesRead: result.pagesRead,
      charsExtracted: result.charsExtracted,
      truncatedByChars: result.truncatedByChars,
      truncatedByPages: result.truncatedByPages,
    });
  }

  function onDrop(e: React.DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  if (fileMeta) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileTextIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{fileMeta.name}</p>
            <p className="text-xs text-muted-foreground">
              {fileMeta.pagesRead} page{fileMeta.pagesRead === 1 ? "" : "s"} ·{" "}
              {fileMeta.charsExtracted.toLocaleString()} characters extracted
              {fileMeta.truncatedByPages && ` (of ${fileMeta.pageCount} total)`}
              {fileMeta.truncatedByChars && " · trimmed to fit"}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onRemove} disabled={disabled} aria-label="Remove file">
          <XIcon className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled || status === "extracting"}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center transition-colors",
          dragOver ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40",
          (disabled || status === "extracting") && "pointer-events-none opacity-60",
        )}
      >
        {status === "extracting" ? (
          <>
            <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Reading PDF…</p>
          </>
        ) : (
          <>
            <UploadIcon className="size-5 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Click to upload a PDF, or drag it here</p>
            <p className="text-xs text-muted-foreground">Text-based PDFs up to 20MB</p>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {status === "error" && error && (
        <p role="alert" className="flex items-start gap-1.5 text-sm text-destructive">
          <AlertTriangleIcon className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
