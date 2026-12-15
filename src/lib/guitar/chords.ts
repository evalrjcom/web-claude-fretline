import { noteName, pcOf, STANDARD_TUNING, type FretPos } from "@/lib/guitar/theory";

/** null = muted. 0 = open. Otherwise a fret number. Low E → high e. */
export type Frets = [number | null, number | null, number | null, number | null, number | null, number | null];

export type ChordGroup = "open" | "barre" | "seventh" | "power" | "shell" | "sus" | "triad";

export type ChordShape = {
  id: string;
  name: string;
  root: string;
  group: ChordGroup;
  frets: Frets;
  fingers: Frets;
  barre?: { fret: number; from: number; to: number };
};

export const CHORDS: ChordShape[] = [
  { id: "E", name: "E", root: "E", group: "open", frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  { id: "Em", name: "Em", root: "E", group: "open", frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  { id: "G", name: "G", root: "G", group: "open", frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 4] },
  { id: "C", name: "C", root: "C", group: "open", frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, 0, 1, 0] },
  { id: "D", name: "D", root: "D", group: "open", frets: [null, null, 0, 2, 3, 2], fingers: [null, null, 0, 1, 3, 2] },
  { id: "A", name: "A", root: "A", group: "open", frets: [null, 0, 2, 2, 2, 0], fingers: [null, 0, 1, 2, 3, 0] },
  { id: "Am", name: "Am", root: "A", group: "open", frets: [null, 0, 2, 2, 1, 0], fingers: [null, 0, 2, 3, 1, 0] },
  { id: "Dm", name: "Dm", root: "D", group: "open", frets: [null, null, 0, 2, 3, 1], fingers: [null, null, 0, 2, 3, 1] },
  { id: "E7", name: "E7", root: "E", group: "seventh", frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  { id: "A7", name: "A7", root: "A", group: "seventh", frets: [null, 0, 2, 0, 2, 0], fingers: [null, 0, 2, 0, 3, 0] },
  { id: "B7", name: "B7", root: "B", group: "seventh", frets: [null, 2, 1, 2, 0, 2], fingers: [null, 2, 1, 3, 0, 4] },
  { id: "G7", name: "G7", root: "G", group: "seventh", frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  { id: "C7", name: "C7", root: "C", group: "seventh", frets: [null, 3, 2, 3, 1, 0], fingers: [null, 3, 2, 4, 1, 0] },
  { id: "D7", name: "D7", root: "D", group: "seventh", frets: [null, null, 0, 2, 1, 2], fingers: [null, null, 0, 2, 1, 3] },
  { id: "Am7", name: "Am7", root: "A", group: "seventh", frets: [null, 0, 2, 0, 1, 0], fingers: [null, 0, 2, 0, 1, 0] },
  { id: "Dm7", name: "Dm7", root: "D", group: "seventh", frets: [null, null, 0, 2, 1, 1], fingers: [null, null, 0, 2, 1, 1] },
  { id: "Cmaj7", name: "Cmaj7", root: "C", group: "seventh", frets: [null, 3, 2, 0, 0, 0], fingers: [null, 3, 2, 0, 0, 0] },
  { id: "Gmaj7", name: "Gmaj7", root: "G", group: "seventh", frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1] },
  { id: "F", name: "F", root: "F", group: "barre", frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
  { id: "F-easy", name: "F (small)", root: "F", group: "barre", frets: [null, null, 3, 2, 1, 1], fingers: [null, null, 3, 2, 1, 1], barre: { fret: 1, from: 4, to: 5 } },
  { id: "Bm", name: "Bm", root: "B", group: "barre", frets: [null, 2, 4, 4, 3, 2], fingers: [null, 1, 3, 4, 2, 1], barre: { fret: 2, from: 1, to: 5 } },
  { id: "C-barre", name: "C (A-shape)", root: "C", group: "barre", frets: [null, 3, 5, 5, 5, 3], fingers: [null, 1, 3, 3, 3, 1], barre: { fret: 3, from: 1, to: 5 } },
  { id: "C-e-shape", name: "C (E-shape)", root: "C", group: "barre", frets: [8, 10, 10, 9, 8, 8], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 8, from: 0, to: 5 } },
  { id: "E5", name: "E5", root: "E", group: "power", frets: [0, 2, 2, null, null, null], fingers: [0, 1, 3, null, null, null] },
  { id: "A5", name: "A5", root: "A", group: "power", frets: [null, 0, 2, 2, null, null], fingers: [null, 0, 1, 3, null, null] },
  { id: "G5", name: "G5", root: "G", group: "power", frets: [3, 5, 5, null, null, null], fingers: [1, 3, 4, null, null, null] },
  { id: "C5", name: "C5", root: "C", group: "power", frets: [null, 3, 5, 5, null, null], fingers: [null, 1, 3, 4, null, null] },
  { id: "D5", name: "D5", root: "D", group: "power", frets: [null, null, 0, 2, 3, null], fingers: [null, null, 0, 1, 3, null] },
  { id: "F5", name: "F5", root: "F", group: "power", frets: [1, 3, 3, null, null, null], fingers: [1, 3, 4, null, null, null] },
  { id: "Asus2", name: "Asus2", root: "A", group: "sus", frets: [null, 0, 2, 2, 0, 0], fingers: [null, 0, 1, 2, 0, 0] },
  { id: "Asus4", name: "Asus4", root: "A", group: "sus", frets: [null, 0, 2, 2, 3, 0], fingers: [null, 0, 1, 2, 3, 0] },
  { id: "Dsus2", name: "Dsus2", root: "D", group: "sus", frets: [null, null, 0, 2, 3, 0], fingers: [null, null, 0, 1, 2, 0] },
  { id: "Dsus4", name: "Dsus4", root: "D", group: "sus", frets: [null, null, 0, 2, 3, 3], fingers: [null, null, 0, 1, 3, 4] },
  { id: "Esus4", name: "Esus4", root: "E", group: "sus", frets: [0, 2, 2, 2, 0, 0], fingers: [0, 2, 3, 4, 0, 0] },
  { id: "Cadd9", name: "Cadd9", root: "C", group: "sus", frets: [null, 3, 2, 0, 3, 3], fingers: [null, 2, 1, 0, 3, 4] },
  { id: "Dm7-shell", name: "Dm7 shell", root: "D", group: "shell", frets: [null, 5, 3, 5, null, null], fingers: [null, 2, 1, 3, null, null] },
  { id: "G7-shell", name: "G7 shell", root: "G", group: "shell", frets: [3, null, 3, 4, null, null], fingers: [1, null, 2, 3, null, null] },
  { id: "Cmaj7-shell", name: "Cmaj7 shell", root: "C", group: "shell", frets: [null, 3, 2, 4, null, null], fingers: [null, 2, 1, 3, null, null] },
  { id: "C-triad", name: "C triad", root: "C", group: "triad", frets: [null, null, null, 5, 5, 3], fingers: [null, null, null, 2, 3, 1] },
  { id: "Am-triad", name: "Am triad", root: "A", group: "triad", frets: [null, null, null, 2, 1, 0], fingers: [null, null, null, 2, 1, 0] },
  { id: "Dm-triad", name: "Dm triad", root: "D", group: "triad", frets: [null, null, null, 7, 6, 5], fingers: [null, null, null, 3, 2, 1] },
  { id: "Em-triad", name: "Em triad", root: "E", group: "triad", frets: [null, null, null, 9, 8, 7], fingers: [null, null, null, 3, 2, 1] },
  { id: "F-triad", name: "F triad", root: "F", group: "triad", frets: [null, null, null, 10, 10, 8], fingers: [null, null, null, 2, 3, 1] },
  { id: "G-triad", name: "G triad", root: "G", group: "triad", frets: [null, null, null, 12, 12, 10], fingers: [null, null, null, 2, 3, 1] },
];

export const GROUP_LABEL: Record<ChordGroup, string> = {
  open: "Open",
  barre: "Barre",
  seventh: "Sevenths",
  power: "Power",
  shell: "Shells",
  sus: "Sus & add",
  triad: "Triads",
};

export function chordById(id: string): ChordShape {
  const chord = CHORDS.find((item) => item.id === id);
  if (!chord) throw new Error(`Unknown chord ${id}`);
  return chord;
}

export function shapeMidis(frets: readonly (number | null)[], tuning: readonly number[] = STANDARD_TUNING): number[] {
  const notes: number[] = [];
  frets.forEach((fret, string) => {
    if (fret === null) return;
    notes.push(tuning[string] + fret);
  });
  return notes;
}

export function soundingNotes(frets: readonly (number | null)[], flats = false): string[] {
  const notes: string[] = [];
  frets.forEach((fret, string) => {
    if (fret === null) return;
    notes.push(noteName((STANDARD_TUNING[string] + fret) % 12, flats));
  });
  return notes;
}

export function diagramWindow(frets: readonly (number | null)[]): { start: number; rows: number } {
  const pressed = frets.filter((fret): fret is number => fret !== null && fret > 0);
  if (pressed.length === 0) return { start: 1, rows: 4 };
  const min = Math.min(...pressed);
  const max = Math.max(...pressed);
  const hasOpen = frets.some((fret) => fret === 0);
  // An open string is only true against the nut. Starting at fret 2 turned Em, G, A, and D
  // into a shifted shape whose open circles were a different note.
  if (hasOpen || min <= 1) return { start: 1, rows: Math.max(4, max) };
  return { start: min, rows: Math.max(4, max - min + 1) };
}

type QualityId = "major" | "minor" | "dom7" | "maj7" | "m7" | "sus4" | "power";

const E_SHAPE: Record<QualityId, (number | null)[]> = {
  major: [0, 2, 2, 1, 0, 0],
  minor: [0, 2, 2, 0, 0, 0],
  dom7: [0, 2, 0, 1, 0, 0],
  maj7: [0, 2, 1, 1, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  sus4: [0, 2, 2, 2, 0, 0],
  power: [0, 2, 2, null, null, null],
};

const A_SHAPE: Record<QualityId, (number | null)[]> = {
  major: [null, 0, 2, 2, 2, 0],
  minor: [null, 0, 2, 2, 1, 0],
  dom7: [null, 0, 2, 0, 2, 0],
  maj7: [null, 0, 2, 1, 2, 0],
  m7: [null, 0, 2, 0, 1, 0],
  sus4: [null, 0, 2, 2, 3, 0],
  power: [null, 0, 2, 2, null, null],
};

/** A practical movable grip when the library has no named shape for this root. */
export function gripFor(root: string, quality: QualityId): Frets {
  const named = CHORDS.find((chord) => chord.root === root && matchesQuality(chord, quality));
  if (named && (quality !== "power" || named.group === "power")) return named.frets;

  const rootPc = pcOf(root);
  const eFret = (rootPc - 4 + 12) % 12;
  const aFret = (rootPc - 9 + 12) % 12;
  const useE = eFret === 0 || (aFret !== 0 && eFret <= aFret);
  const template = useE ? E_SHAPE[quality] : A_SHAPE[quality];
  const base = useE ? eFret : aFret;
  return template.map((fret) => (fret === null ? null : fret + base)) as Frets;
}

function matchesQuality(chord: ChordShape, quality: QualityId): boolean {
  if (quality === "major") return chord.group === "open" && !chord.name.endsWith("m") && chord.name.length <= 2;
  if (quality === "minor") return chord.group === "open" && /m$/.test(chord.name) && !chord.name.includes("7");
  if (quality === "dom7") return chord.group === "seventh" && /7$/.test(chord.name) && !chord.name.includes("m") && !chord.name.includes("maj");
  if (quality === "maj7") return chord.name.includes("maj7");
  if (quality === "m7") return /m7/.test(chord.name) && chord.group === "seventh";
  if (quality === "sus4") return chord.name.endsWith("sus4");
  if (quality === "power") return chord.group === "power";
  return false;
}

export const QUALITY_INTERVALS: Record<QualityId, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dom7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  sus4: [0, 5, 7],
  power: [0, 7],
};

/** Chord tones in the actual tuning. Standard open shapes are wrong once a string is retuned. */
export function tonesGrip(tuning: readonly number[], root: string, intervals: readonly number[]): Frets {
  const rootPc = pcOf(root);
  const allowed = new Set(intervals);
  let best: (number | null)[] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let anchor = 0; anchor <= 8; anchor += 1) {
    const frets: (number | null)[] = [];
    let score = 0;
    let voiced = 0;
    for (let string = 0; string < 6; string += 1) {
      const open = tuning[string] ?? 0;
      let pick: number | null = null;
      for (let fret = anchor; fret <= anchor + 4 && fret <= 15; fret += 1) {
        const interval = (((open + fret) % 12) - rootPc + 12) % 12;
        if (allowed.has(interval)) {
          pick = fret;
          break;
        }
      }
      frets.push(pick);
      if (pick !== null) {
        voiced += 1;
        score += pick;
      }
    }
    if (voiced >= 3 && score < bestScore) {
      best = frets;
      bestScore = score;
    }
  }
  const picked = best ?? [null, null, null, null, null, null];
  return [picked[0], picked[1], picked[2], picked[3], picked[4], picked[5]];
}

/** Open strings become the capo fret. A mute stays a mute. */
export function withCapo(frets: readonly (number | null)[], capo: number): (number | null)[] {
  if (!(capo > 0)) return [...frets];
  return frets.map((fret) => (fret === null ? null : fret + capo));
}

export function gripMarks(frets: readonly (number | null)[]): FretPos[] {
  const marks: FretPos[] = [];
  frets.forEach((fret, string) => {
    if (fret === null) return;
    marks.push({ string, fret });
  });
  return marks;
}

export const QUALITIES: { id: QualityId; name: string }[] = [
  { id: "major", name: "Major" },
  { id: "minor", name: "Minor" },
  { id: "dom7", name: "Dominant 7" },
  { id: "maj7", name: "Major 7" },
  { id: "m7", name: "Minor 7" },
  { id: "sus4", name: "Sus4" },
  { id: "power", name: "Power" },
];

export type { QualityId };
