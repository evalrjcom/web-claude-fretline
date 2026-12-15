export const NOTE_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export const NOTE_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;

const FLAT_ROOTS = new Set(["F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"]);

const PC: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};

export const INTERVAL_NAMES = [
  "R",
  "m2",
  "M2",
  "m3",
  "M3",
  "P4",
  "TT",
  "P5",
  "m6",
  "M6",
  "m7",
  "M7",
] as const;

export type ScaleId =
  | "major"
  | "minor"
  | "maj-pent"
  | "min-pent"
  | "blues"
  | "dorian"
  | "mixolydian"
  | "harm-min"
  | "mel-min";

export const SCALES: { id: ScaleId; name: string; intervals: number[]; hint: string }[] = [
  { id: "major", name: "Major", intervals: [0, 2, 4, 5, 7, 9, 11], hint: "W W H W W W H" },
  { id: "minor", name: "Natural minor", intervals: [0, 2, 3, 5, 7, 8, 10], hint: "W H W W H W W" },
  { id: "maj-pent", name: "Major pentatonic", intervals: [0, 2, 4, 7, 9], hint: "Five notes, no half steps" },
  { id: "min-pent", name: "Minor pentatonic", intervals: [0, 3, 5, 7, 10], hint: "The box most solos start in" },
  { id: "blues", name: "Blues", intervals: [0, 3, 5, 6, 7, 10], hint: "Minor pentatonic plus the flat 5" },
  { id: "dorian", name: "Dorian", intervals: [0, 2, 3, 5, 7, 9, 10], hint: "Minor with a raised 6" },
  { id: "mixolydian", name: "Mixolydian", intervals: [0, 2, 4, 5, 7, 9, 10], hint: "Major with a lowered 7" },
  { id: "harm-min", name: "Harmonic minor", intervals: [0, 2, 3, 5, 7, 8, 11], hint: "Minor with a raised 7" },
  { id: "mel-min", name: "Melodic minor", intervals: [0, 2, 3, 5, 7, 9, 11], hint: "Jazz minor: raised 6 and 7" },
];

export const STANDARD_TUNING = [40, 45, 50, 55, 59, 64] as const;

export type TuningId = "standard" | "drop-d" | "half-down" | "dadgad" | "open-g" | "open-d";

export const TUNINGS: { id: TuningId; name: string; midis: number[]; label: string }[] = [
  { id: "standard", name: "Standard", midis: [40, 45, 50, 55, 59, 64], label: "E A D G B E" },
  { id: "drop-d", name: "Drop D", midis: [38, 45, 50, 55, 59, 64], label: "D A D G B E" },
  { id: "half-down", name: "Half step down", midis: [39, 44, 49, 54, 58, 63], label: "Eb Ab Db Gb Bb Eb" },
  { id: "dadgad", name: "DADGAD", midis: [38, 45, 50, 55, 57, 62], label: "D A D G A D" },
  { id: "open-g", name: "Open G", midis: [38, 43, 50, 55, 59, 62], label: "D G D G B D" },
  { id: "open-d", name: "Open D", midis: [38, 45, 50, 54, 57, 62], label: "D A D F# A D" },
];

export const STRING_LABELS = ["E", "A", "D", "G", "B", "e"] as const;
export const STRING_FULL = ["low E", "A", "D", "G", "B", "high e"] as const;

export const INLAY_FRETS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
export const DOUBLE_INLAY = new Set([12, 24]);

export function pcOf(name: string): number {
  const value = PC[name];
  if (value === undefined) throw new Error(`Unknown note ${name}`);
  return value;
}

export function preferFlats(root: string): boolean {
  return FLAT_ROOTS.has(root);
}

export function noteName(pc: number, flats = false): string {
  const table = flats ? NOTE_FLAT : NOTE_SHARP;
  return table[((pc % 12) + 12) % 12];
}

export function midiToName(midi: number, flats = false): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${noteName(pc, flats)}${octave}`;
}

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function freqToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

export function scaleById(id: ScaleId) {
  const scale = SCALES.find((item) => item.id === id);
  if (!scale) throw new Error(`Unknown scale ${id}`);
  return scale;
}

export function tuningById(id: TuningId) {
  const tuning = TUNINGS.find((item) => item.id === id);
  if (!tuning) throw new Error(`Unknown tuning ${id}`);
  return tuning;
}

export type FretPos = { string: number; fret: number };

export function positionsFor(
  tuning: readonly number[],
  root: string,
  intervals: readonly number[],
  fretCount: number,
  range?: { from: number; to: number },
): { string: number; fret: number; interval: number; midi: number }[] {
  const rootPc = pcOf(root);
  const allowed = new Set(intervals);
  const out: { string: number; fret: number; interval: number; midi: number }[] = [];
  for (let string = 0; string < tuning.length; string += 1) {
    for (let fret = 0; fret <= fretCount; fret += 1) {
      // Open strings used to ignore the window and leak into high-position diagrams.
      if (range && (fret < range.from || fret > range.to)) continue;
      const midi = tuning[string] + fret;
      const interval = (((midi % 12) - rootPc) % 12 + 12) % 12;
      if (!allowed.has(interval)) continue;
      out.push({ string, fret, interval, midi });
    }
  }
  return out;
}

export const ROOTS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"] as const;
