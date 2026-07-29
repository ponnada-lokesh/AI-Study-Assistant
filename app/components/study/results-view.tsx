import { LayersIcon, ListChecksIcon, PlusIcon } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { FlashcardsView } from "~/components/study/flashcards-view";
import { QuizView } from "~/components/study/quiz-view";
import type { StudyPack } from "~/lib/schema";

interface ResultsViewProps {
  pack: StudyPack;
  onNewPack: () => void;
}

export function ResultsView({ pack, onNewPack }: ResultsViewProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-300">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{pack.title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{pack.summary}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onNewPack} className="shrink-0">
          <PlusIcon className="size-3.5" />
          New
        </Button>
      </div>

      <Tabs defaultValue="flashcards">
        <TabsList>
          <TabsTrigger value="flashcards">
            <LayersIcon className="size-3.5" />
            Flashcards
            <span className="text-muted-foreground">{pack.flashcards.length}</span>
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <ListChecksIcon className="size-3.5" />
            Quiz
            <span className="text-muted-foreground">{pack.mcqs.length}</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="flashcards" className="pt-4">
          <FlashcardsView cards={pack.flashcards} />
        </TabsContent>
        <TabsContent value="quiz" className="pt-4">
          <QuizView mcqs={pack.mcqs} packTitle={pack.title} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
