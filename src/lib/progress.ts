import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type Miss = { string: number; fret: number; count: number };
type LickNote = { string: number; fret: number };

type ProgressState = {
  completed: string[];
  /** Next step index to open for an in-progress lesson. */
  step: Record<string, number>;
  lastLessonId: string | null;
  streak: number;
  lastDay: string | null;
  /** Frets the learner failed to find. Capped at ten, newest first. */
  misses: Miss[];
  /** One saved phrase. Not a library. */
  lick: LickNote[];
  completeThrough: (lessonId: string, nextStep: number, stepCount: number) => void;
  noteMiss: (string: number, fret: number) => void;
  setLick: (notes: LickNote[]) => void;
  reset: () => void;
};

function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function yesterday(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return localDay(date);
}

/** A stored streak from last week used to keep displaying after the chain had already broken. */
export function practiceStreak(streak: number, lastDay: string | null, now = new Date()): number {
  const clean = safeStreak(streak);
  if (!lastDay || clean === 0) return 0;
  const today = localDay(now);
  const prior = new Date(now);
  prior.setDate(prior.getDate() - 1);
  if (lastDay === today || lastDay === localDay(prior)) return clean;
  return 0;
}

function cleanMisses(value: unknown): Miss[] {
  if (!Array.isArray(value)) return [];
  const misses: Miss[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Partial<Miss>;
    const count = typeof rec.count === "number" ? rec.count : 0;
    if (!Number.isInteger(rec.string) || !Number.isInteger(rec.fret)) continue;
    if (rec.string! < 0 || rec.string! > 5 || rec.fret! < 0 || rec.fret! > 15) continue;
    if (!Number.isFinite(count) || count < 1) continue;
    misses.push({ string: rec.string!, fret: rec.fret!, count: Math.min(99, Math.floor(count)) });
    if (misses.length >= 10) break;
  }
  return misses;
}

function cleanLick(value: unknown): LickNote[] {
  if (!Array.isArray(value)) return [];
  const lick: LickNote[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Partial<LickNote>;
    if (!Number.isInteger(rec.string) || !Number.isInteger(rec.fret)) continue;
    if (rec.string! < 0 || rec.string! > 5 || rec.fret! < 0 || rec.fret! > 15) continue;
    lick.push({ string: rec.string!, fret: rec.fret! });
    if (lick.length >= 12) break;
  }
  return lick;
}

function safeStreak(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(999, Math.floor(value));
}

function withStreak(state: { streak: number; lastDay: string | null }) {
  const today = localDay();
  const previous = safeStreak(state.streak);
  if (state.lastDay === today) return { streak: previous || 1, lastDay: state.lastDay };
  const streak = state.lastDay === yesterday() ? previous + 1 : 1;
  return { streak, lastDay: today };
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      completed: [],
      step: {},
      lastLessonId: null,
      streak: 0,
      lastDay: null,
      misses: [],
      lick: [],
      completeThrough: (lessonId, nextStep, stepCount) => {
        const current = get();
        const done = nextStep >= stepCount;
        const completed = done
          ? current.completed.includes(lessonId)
            ? current.completed
            : [...current.completed, lessonId]
          : current.completed;
        const furthest = current.step[lessonId] ?? 0;
        set({
          completed,
          lastLessonId: lessonId,
          step: { ...current.step, [lessonId]: done ? 0 : Math.max(furthest, nextStep) },
          ...withStreak(current),
        });
      },
      noteMiss: (string, fret) => {
        if (string < 0 || string > 5 || fret < 0 || fret > 15) return;
        const misses = get().misses;
        const prior = misses.find((item) => item.string === string && item.fret === fret);
        const next = prior
          ? [{ string, fret, count: prior.count + 1 }, ...misses.filter((item) => item !== prior)]
          : [{ string, fret, count: 1 }, ...misses];
        set({ misses: next.slice(0, 10) });
      },
      setLick: (notes) => {
        const lick = notes
          .filter((note) => note.string >= 0 && note.string <= 5 && note.fret >= 0 && note.fret <= 15)
          .slice(0, 12);
        set({ lick });
      },
      reset: () =>
        set({ completed: [], step: {}, lastLessonId: null, streak: 0, lastDay: null, misses: [], lick: [] }),
    }),
    {
      name: "fretline-progress",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // A hand-edited or partial save used to crash the home screen (completed.includes).
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<ProgressState>;
        const completed = Array.isArray(saved.completed)
          ? saved.completed.filter((id): id is string => typeof id === "string")
          : [];
        const step: Record<string, number> = {};
        if (saved.step && typeof saved.step === "object") {
          for (const [key, value] of Object.entries(saved.step)) {
            if (typeof value === "number" && Number.isInteger(value) && value >= 0) step[key] = value;
          }
        }
        return {
          ...current,
          completed,
          step,
          lastLessonId: typeof saved.lastLessonId === "string" ? saved.lastLessonId : null,
          streak: safeStreak(typeof saved.streak === "number" ? saved.streak : 0),
          lastDay: typeof saved.lastDay === "string" ? saved.lastDay : null,
          misses: cleanMisses(saved.misses),
          lick: cleanLick(saved.lick),
        };
      },
    },
  ),
);
