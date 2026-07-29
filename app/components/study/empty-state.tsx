import { BookOpenIcon } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-12 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted">
        <BookOpenIcon className="size-5 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">Your study pack will show up here</p>
        <p className="text-sm text-muted-foreground">
          Paste your notes or a topic above, then generate flashcards and a quiz.
        </p>
      </div>
    </div>
  );
}
