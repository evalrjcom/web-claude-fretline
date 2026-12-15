import { chordById } from "@/lib/guitar/chords";
import type { Lesson } from "@/lib/guitar/curriculum";

export const STRUM_PASS = 0.7;

export type FretNote = { string: number; fret: number };

/** Original melody from the tab lesson. High e and B only. */
export const PORCH: FretNote[] = [
  { string: 5, fret: 3 },
  { string: 5, fret: 3 },
  { string: 5, fret: 5 },
  { string: 5, fret: 3 },
  { string: 4, fret: 1 },
  { string: 4, fret: 0 },
  { string: 5, fret: 0 },
  { string: 5, fret: 3 },
];

/** A C D, then C D E. A minor pentatonic, low E and A. */
export const MOTIF: FretNote[] = [
  { string: 0, fret: 5 },
  { string: 0, fret: 8 },
  { string: 1, fret: 5 },
  { string: 0, fret: 8 },
  { string: 1, fret: 5 },
  { string: 1, fret: 7 },
];

export function easedTempo(bpm: number): number {
  if (!(bpm > 0)) return 40;
  return Math.max(40, Math.min(bpm, Math.round(bpm * 0.6)));
}

export function majority(correct: number, total: number): boolean {
  return total > 0 && correct * 2 > total;
}

export function lessonPlan(lesson: Lesson): {
  bpm: number;
  chords: [string, string];
  phrase: FretNote[];
  phraseName: string;
} {
  let bpm = 72;
  const found: string[] = [];
  for (const step of lesson.steps) {
    if (step.kind === "strum") bpm = step.bpm;
    if (step.kind === "teach" && step.chordIds) {
      for (const id of step.chordIds) {
        if (!found.includes(id)) found.push(id);
      }
    }
  }
  const pick = (id: string, fallback: string) => {
    try {
      chordById(id);
      return id;
    } catch {
      return fallback;
    }
  };
  const chords: [string, string] = [
    pick(found[0] ?? "G", "G"),
    pick(found[1] ?? "C", "C"),
  ];
  const advanced = lesson.level === "advanced";
  return { bpm, chords, phrase: advanced ? MOTIF : PORCH, phraseName: advanced ? "Motif" : "Porch" };
}
