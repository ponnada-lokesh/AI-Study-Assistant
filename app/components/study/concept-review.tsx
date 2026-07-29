import { BookOpenIcon, ExternalLinkIcon } from "lucide-react";

interface Mistake {
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  explanation: string;
}

interface ConceptGap {
  concept: string;
  mistakes: Mistake[];
}

interface ConceptReviewProps {
  gaps: ConceptGap[];
  packTitle: string;
}

function referenceLinks(concept: string, packTitle: string) {
  const scoped = packTitle ? `${concept} ${packTitle}` : concept;
  return [
    { label: "Wikipedia", url: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(scoped)}` },
    { label: "YouTube", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${scoped} explained`)}` },
    { label: "Web search", url: `https://www.google.com/search?q=${encodeURIComponent(scoped)}` },
  ];
}

export function ConceptReview({ gaps, packTitle }: ConceptReviewProps) {
  return (
    <div className="animate-in fade-in slide-in-from-top-2 space-y-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 duration-300">
      <div className="flex items-center gap-2">
        <BookOpenIcon className="size-4 text-amber-600 dark:text-amber-400" />
        <p className="text-sm font-medium text-foreground">Concepts to review before retesting</p>
      </div>

      <div className="space-y-4">
        {gaps.map((gap) => (
          <div key={gap.concept} className="space-y-2 rounded-lg border border-amber-500/20 bg-background/50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">
                {gap.concept}
                <span className="ml-1.5 font-normal text-muted-foreground">
                  · {gap.mistakes.length} missed
                </span>
              </p>
              <div className="flex flex-wrap gap-3">
                {referenceLinks(gap.concept, packTitle).map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary underline-offset-2 hover:underline"
                  >
                    {link.label}
                    <ExternalLinkIcon className="size-3" />
                  </a>
                ))}
              </div>
            </div>

            <ul className="space-y-1.5">
              {gap.mistakes.map((m, i) => (
                <li key={i} className="text-sm text-muted-foreground">
                  <span className="text-foreground">You said "{m.yourAnswer}"</span> — correct answer is{" "}
                  <span className="text-foreground">"{m.correctAnswer}"</span>. {m.explanation}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
