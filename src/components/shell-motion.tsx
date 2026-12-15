import { useEffect, useState } from "react";
import { playMidis } from "@/lib/guitar/audio";
import { chordById, gripMarks, shapeMidis } from "@/lib/guitar/chords";
import type { FretMark } from "@/components/fretboard";
import { STANDARD_TUNING } from "@/lib/guitar/theory";

const SHELLS = ["Dm7-shell", "G7-shell", "Cmaj7-shell"] as const;

function pcsOf(id: (typeof SHELLS)[number]): Set<number> {
  const frets = chordById(id).frets;
  const notes = new Set<number>();
  frets.forEach((fret, string) => {
    if (fret === null) return;
    notes.add((STANDARD_TUNING[string] + fret) % 12);
  });
  return notes;
}

/** Dm7 → G7 → Cmaj7. A tone that stays is marked held; the notes that move arrive. */
export function useShellCycle(active: boolean): { marks: FretMark[]; name: string } {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setIndex((value) => (value + 1) % SHELLS.length), 1600);
    return () => window.clearInterval(id);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const shape = chordById(SHELLS[index]);
    playMidis(shapeMidis(shape.frets), 0.02);
  }, [active, index]);

  const current = SHELLS[index];
  const previous = SHELLS[(index + SHELLS.length - 1) % SHELLS.length];
  const held = pcsOf(previous);
  const shape = chordById(current);
  const marks: FretMark[] = gripMarks(shape.frets).map((mark) => {
    const pc = (STANDARD_TUNING[mark.string] + mark.fret) % 12;
    const stays = held.has(pc);
    return {
      ...mark,
      role: stays ? "held" : "lick",
      pulse: stays ? `held-${mark.string}-${mark.fret}` : `move-${index}-${mark.string}-${mark.fret}`,
    };
  });
  return { marks, name: shape.name };
}
