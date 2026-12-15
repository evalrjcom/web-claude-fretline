import { useEffect, useRef, useState } from "react";
import { playMidi } from "@/lib/guitar/audio";
import { easedTempo, type FretNote } from "@/lib/guitar/practice";
import { STANDARD_TUNING } from "@/lib/guitar/theory";
import { cn } from "@/lib/cn";

type Props = {
  notes: FretNote[];
  name: string;
  bpm?: number;
  tuning?: readonly number[];
  onSpot?: (index: number | null) => void;
};

export function PhrasePlayer({ notes, name, bpm = 72, tuning = STANDARD_TUNING, onSpot }: Props) {
  const target = bpm;
  const [tempo, setTempo] = useState(() => easedTempo(bpm));
  const [nudge, setNudge] = useState(0);
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);

  useEffect(() => {
    setTempo(easedTempo(bpm));
  }, [bpm]);

  useEffect(() => () => {
    run.current += 1;
  }, []);

  function play(nextTempo = tempo) {
    if (notes.length === 0) return;
    const token = run.current + 1;
    run.current = token;
    setPlaying(true);
    const gap = 60 / nextTempo;
    notes.forEach((note, index) => {
      window.setTimeout(() => {
        if (run.current !== token) return;
        const open = tuning[note.string];
        if (open !== undefined) playMidi(open + note.fret, 0, 0.95, gap * 0.9);
        onSpot?.(index);
        if (index === notes.length - 1) {
          window.setTimeout(() => {
            if (run.current !== token) return;
            setPlaying(false);
            onSpot?.(null);
            if (nextTempo < target) {
              setTempo(Math.min(target, nextTempo + 4));
              setNudge((value) => value + 1);
            }
          }, gap * 1000);
        }
      }, index * gap * 1000);
    });
  }

  return (
    <div className="mt-4 rounded-lg border border-line bg-surface p-4">
      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-2xl text-fg">{name}</p>
        <p key={nudge} className={cn("text-sm tabular-nums text-muted", nudge > 0 && "tempo-nudge")}>
          {tempo} bpm{tempo < target ? ` of ${target}` : ""}
        </p>
      </div>
      <p className="mt-2 text-sm text-muted">
        Starts at 60%. A full pass adds 4, and it stops at the marked tempo.
      </p>
      <button
        type="button"
        onClick={() => play()}
        disabled={playing || notes.length === 0}
        className="mt-4 min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink disabled:opacity-40"
      >
        {playing ? "Playing" : tempo < target ? "Play, then faster" : "Play"}
      </button>
    </div>
  );
}
