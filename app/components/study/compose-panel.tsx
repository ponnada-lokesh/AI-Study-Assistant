import { useState } from "react";
import { SparklesIcon, FileTextIcon, PenLineIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { PdfDropzone, type PdfFileMeta } from "~/components/study/pdf-dropzone";
import { MAX_INPUT_CHARS, MIN_INPUT_CHARS } from "~/lib/schema";

const EXAMPLES = [
  "Photosynthesis: light-dependent and light-independent reactions",
  "The French Revolution: causes, timeline, and key figures",
  "Big-O notation and common time complexities",
  "Cell division: mitosis vs meiosis",
];

interface ComposePanelProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export function ComposePanel({ value, onChange, onSubmit, isLoading }: ComposePanelProps) {
  const [pdfMeta, setPdfMeta] = useState<PdfFileMeta | null>(null);
  const trimmedLength = value.trim().length;
  const isValid = trimmedLength >= MIN_INPUT_CHARS && trimmedLength <= MAX_INPUT_CHARS;

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && isValid && !isLoading) {
      e.preventDefault();
      onSubmit();
    }
  }

  function handleManualChange(next: string) {
    if (pdfMeta) setPdfMeta(null); // editing by hand detaches from the uploaded file
    onChange(next);
  }

  function handlePdfExtracted(text: string, meta: PdfFileMeta) {
    setPdfMeta(meta);
    onChange(text);
  }

  function handlePdfRemove() {
    setPdfMeta(null);
    onChange("");
  }

  return (
    <div className="space-y-3">
      <Tabs defaultValue="paste">
        <TabsList>
          <TabsTrigger value="paste">
            <PenLineIcon className="size-3.5" />
            Paste text
          </TabsTrigger>
          <TabsTrigger value="pdf">
            <FileTextIcon className="size-3.5" />
            Upload PDF
          </TabsTrigger>
        </TabsList>

        <TabsContent value="paste" className="space-y-3 pt-3">
          <Textarea
            value={value}
            onChange={(e) => handleManualChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste your notes, or just type a topic you want to study (e.g. “Newton's laws of motion”)…"
            className="min-h-40 resize-y text-base sm:text-sm"
            maxLength={MAX_INPUT_CHARS}
            disabled={isLoading}
            aria-label="Notes or topic to study"
          />
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                disabled={isLoading}
                onClick={() => handleManualChange(example)}
                className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pdf" className="pt-3">
          <PdfDropzone
            fileMeta={pdfMeta}
            onExtracted={handlePdfExtracted}
            onRemove={handlePdfRemove}
            disabled={isLoading}
          />
        </TabsContent>
      </Tabs>

      <div className="flex items-center justify-end">
        <span
          className={`shrink-0 text-xs tabular-nums ${
            trimmedLength > MAX_INPUT_CHARS ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {trimmedLength.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()}
        </span>
      </div>

      <Button
        onClick={onSubmit}
        disabled={!isValid || isLoading}
        className="w-full sm:w-auto"
        size="lg"
      >
        <SparklesIcon className="size-4" />
        {isLoading ? "Generating…" : "Generate study pack"}
      </Button>
    </div>
  );
}
