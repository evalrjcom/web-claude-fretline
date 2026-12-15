import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChangeClock } from "@/components/change-clock";
import { EarTrainer, type EarMode } from "@/components/ear-trainer";
import { Metronome } from "@/components/metronome";
import { Tuner } from "@/components/tuner";
import { cn } from "@/lib/cn";

type Tab = "metronome" | "tuner" | "ear" | "changes";

function readTool(value: unknown): Tab {
  return value === "tuner" || value === "ear" || value === "metronome" || value === "changes" ? value : "metronome";
}

export const Route = createFileRoute("/bench")({
  validateSearch: (search: Record<string, unknown>): { tool: Tab } => ({
    tool: readTool(search.tool),
  }),
  component: BenchPage,
});

function BenchPage() {
  const { tool } = Route.useSearch();
  const navigate = useNavigate();
  const [earMode, setEarMode] = useState<EarMode>("intervals");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <p className="text-sm text-brass">The bench</p>
      <h1 className="mt-2 text-4xl text-fg">Time, pitch, changes, and ear.</h1>
      <p className="mt-3 max-w-xl text-muted">
        The metronome is the teacher you will keep. The tuner follows the tuning you pick. Changes are a
        one-minute clock you score yourself. The ear rounds are short on purpose.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {(
          [
            ["metronome", "Metronome"],
            ["tuner", "Tuner"],
            ["ear", "Ear"],
            ["changes", "Changes"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              // The tab used to live only in state, so a refresh dumped you back on the metronome.
              void navigate({ to: "/bench", search: { tool: id }, replace: true });
            }}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm",
              tool === id ? "bg-brass text-brass-ink" : "border border-line text-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-5">
        {tool === "metronome" && <Metronome />}
        {tool === "tuner" && <Tuner />}
        {tool === "ear" && (
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              {(
                [
                  ["intervals", "Intervals"],
                  ["chords", "Chord color"],
                  ["cadence", "Cadence"],
                  ["match", "Sing back"],
                  ["dorian", "Dorian or minor"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setEarMode(id)}
                  className={cn(
                    "min-h-11 rounded-full px-3 text-sm",
                    earMode === id ? "bg-fg text-brass-ink" : "border border-line text-muted",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <EarTrainer key={earMode} mode={earMode} rounds={4} />
          </div>
        )}
        {tool === "changes" && <ChangeClock />}
      </div>
    </main>
  );
}
