import { AlertTriangleIcon, RotateCcwIcon, PencilIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import type { GenerateError } from "~/hooks/use-generate";

interface ErrorStateProps {
  error: GenerateError;
  onRetry: () => void;
  onEdit: () => void;
}

export function ErrorState({ error, onRetry, onEdit }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="animate-in fade-in slide-in-from-top-2 flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5 duration-300 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertTriangleIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <p className="text-sm font-medium text-foreground">Couldn't generate your study pack</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{error.message}</p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2 self-stretch sm:self-auto">
        <Button variant="outline" size="sm" onClick={onEdit} className="flex-1 sm:flex-none">
          <PencilIcon className="size-3.5" />
          Edit
        </Button>
        <Button size="sm" onClick={onRetry} className="flex-1 sm:flex-none">
          <RotateCcwIcon className="size-3.5" />
          Retry
        </Button>
      </div>
    </div>
  );
}
