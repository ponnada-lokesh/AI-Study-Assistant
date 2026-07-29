import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, RotateCwIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import type { Flashcard } from "~/lib/schema";

interface FlashcardsViewProps {
  cards: Flashcard[];
}

export function FlashcardsView({ cards }: FlashcardsViewProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const card = cards[index];
  const isFirst = index === 0;
  const isLast = index === cards.length - 1;

  function goNext() {
    setFlipped(false);
    setIndex((i) => Math.min(i + 1, cards.length - 1));
  }

  function goPrev() {
    setFlipped(false);
    setIndex((i) => Math.max(i - 1, 0));
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const el = containerRef.current;
      if (!el || el.offsetParent === null) return; // not visible (e.g. other tab active)
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;

      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cards.length]);

  return (
    <div ref={containerRef} className="space-y-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <span className="hidden sm:inline">← → to navigate · space to flip</span>
      </div>

      <div className="perspective-1000 mx-auto h-64 w-full max-w-lg sm:h-72">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={flipped ? "Show question" : "Show answer"}
          className={`preserve-3d relative h-full w-full cursor-pointer transition-transform duration-500 ease-out ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Question</span>
            <p className="text-base font-medium text-balance text-foreground sm:text-lg">{card.question}</p>
          </div>
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center shadow-sm">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Answer</span>
            <p className="text-base text-balance text-foreground sm:text-lg">{card.answer}</p>
          </div>
        </button>
      </div>

      <div className="flex items-center justify-center gap-2">
        <Button variant="outline" size="icon" onClick={goPrev} disabled={isFirst} aria-label="Previous card">
          <ChevronLeftIcon className="size-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setFlipped((f) => !f)}>
          <RotateCwIcon className="size-3.5" />
          Flip
        </Button>
        <Button variant="outline" size="icon" onClick={goNext} disabled={isLast} aria-label="Next card">
          <ChevronRightIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
}
