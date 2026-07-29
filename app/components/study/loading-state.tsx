import { useEffect, useState } from "react";
import { Loader2Icon } from "lucide-react";

import { Skeleton } from "~/components/ui/skeleton";

const MESSAGES = [
  "Reading your material…",
  "Identifying key concepts…",
  "Drafting flashcards…",
  "Writing quiz questions…",
];

export function LoadingState() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMessageIndex((i) => (i + 1) % MESSAGES.length);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="animate-in fade-in space-y-6 duration-300" aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" />
        <span key={messageIndex} className="animate-in fade-in duration-300">
          {MESSAGES[messageIndex]}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-border p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
