import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GraduationCapIcon } from "lucide-react";

import type { Route } from "./+types/home";
import { ThemeToggle } from "~/components/theme-toggle";
import { ComposePanel } from "~/components/study/compose-panel";
import { LoadingState } from "~/components/study/loading-state";
import { ErrorState } from "~/components/study/error-state";
import { EmptyState } from "~/components/study/empty-state";
import { ResultsView } from "~/components/study/results-view";
import { useGenerate } from "~/hooks/use-generate";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Study Assistant" },
    {
      name: "description",
      content: "Turn your notes or a topic into flashcards and a quiz.",
    },
  ];
}

export default function Home() {
  const [input, setInput] = useState("");
  const [composeKey, setComposeKey] = useState(0);
  const { status, data, error, generate, retry, reset } = useGenerate();

  useEffect(() => {
    if (status === "success") {
      toast.success("Study pack ready");
    }
  }, [status]);

  function handleSubmit() {
    generate(input);
  }

  function handleEdit() {
    reset();
  }

  function handleNewPack() {
    setInput("");
    setComposeKey((k) => k + 1);
    reset();
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCapIcon className="size-4" />
            </div>
            <span className="text-sm font-semibold text-foreground">Study Assistant</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Turn notes into flashcards & a quiz
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Paste your notes, upload a PDF, or type a topic — the AI builds a study pack you can flip through and test yourself on.
          </p>
        </div>

        <div className="space-y-6">
          <ComposePanel
            key={composeKey}
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            isLoading={status === "loading"}
          />

          {status === "loading" && <LoadingState />}
          {status === "error" && error && (
            <ErrorState error={error} onRetry={retry} onEdit={handleEdit} />
          )}
          {status === "idle" && <EmptyState />}
          {status === "success" && data && (
            <ResultsView pack={data} onNewPack={handleNewPack} />
          )}
        </div>
      </main>
    </div>
  );
}
