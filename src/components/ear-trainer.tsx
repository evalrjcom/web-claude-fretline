import { useEffect, useRef, useState } from "react";
import { playMidi, playMidis } from "@/lib/guitar/audio";
import { startPitchListener } from "@/lib/guitar/listen";
import { majority } from "@/lib/guitar/practice";
import { freqToMidi } from "@/lib/guitar/theory";
import { cn } from "@/lib/cn";

export type EarMode = "intervals" | "chords" | "dorian" | "match" | "cadence";

type Mode = Exclude<EarMode, "match">;

type Question = {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  answer: string;
  play: () => void;
};

const BASIC_INTERVALS = [
  { id: "m3", name: "Minor 3rd", semis: 3 },
  { id: "M3", name: "Major 3rd", semis: 4 },
  { id: "P4", name: "Perfect 4th", semis: 5 },
  { id: "P5", name: "Perfect 5th", semis: 7 },
  { id: "P8", name: "Octave", semis: 12 },
];

const CHORD_COLORS = [
  { id: "maj", name: "Major", intervals: [0, 4, 7] },
  { id: "min", name: "Minor", intervals: [0, 3, 7] },
  { id: "dom", name: "Dominant 7", intervals: [0, 4, 7, 10] },
];

function makeQuestions(mode: Mode, rounds: number): Question[] {
  const questions: Question[] = [];
  for (let index = 0; index < rounds; index += 1) {
    if (mode === "dorian") {
      const dorianFirst = Math.random() > 0.5;
      const minor = [57, 60, 62, 65, 64];
      const dorian = [57, 60, 62, 66, 64];
      questions.push({
        id: `d-${index}`,
        prompt: "Which phrase is A Dorian? The other is natural minor.",
        options: [
          { id: "1", label: "Phrase 1" },
          { id: "2", label: "Phrase 2" },
        ],
        answer: dorianFirst ? "1" : "2",
        play: () => {
          // Short notes. The old 1.4s decay smeared phrase 2 into phrase 1.
          playPhrase(dorianFirst ? dorian : minor, 0);
          playPhrase(dorianFirst ? minor : dorian, 1.85);
        },
      });
      continue;
    }
    if (mode === "chords") {
      const choice = CHORD_COLORS[Math.floor(Math.random() * CHORD_COLORS.length)];
      const root = 52 + Math.floor(Math.random() * 7);
      questions.push({
        id: `c-${index}`,
        prompt: "What color is this chord?",
        options: CHORD_COLORS.map((item) => ({ id: item.id, label: item.name })),
        answer: choice.id,
        play: () => playMidis(choice.intervals.map((interval) => root + interval), 0.02),
      });
      continue;
    }
    if (mode === "cadence") {
      const twists = [
        { id: "same", name: "Still major", notes: [62, 66, 69] },
        { id: "min", name: "Became minor", notes: [62, 65, 69] },
        { id: "dom", name: "Became a dominant 7", notes: [62, 66, 69, 72] },
      ];
      const choice = twists[Math.floor(Math.random() * twists.length)];
      const g = [55, 59, 62];
      const d = [62, 66, 69];
      const c = [60, 64, 67];
      questions.push({
        id: `cad-${index}`,
        prompt: "G, D, C. Then the same cadence again. What happened to the middle chord?",
        options: twists.map((item) => ({ id: item.id, label: item.name })),
        answer: choice.id,
        play: () => {
          playCadence(g, d, c, 0);
          playCadence(g, choice.notes, c, 2.5);
        },
      });
      continue;
    }
    const choice = BASIC_INTERVALS[Math.floor(Math.random() * BASIC_INTERVALS.length)];
    const root = 60 + Math.floor(Math.random() * 6);
    const distractors = BASIC_INTERVALS.filter((item) => item.id !== choice.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [...distractors, choice]
      .sort(() => Math.random() - 0.5)
      .map((item) => ({ id: item.id, label: item.name }));
    questions.push({
      id: `i-${index}-${choice.id}`,
      prompt: "Name the interval. The second note is higher.",
      options,
      answer: choice.id,
      play: () => {
        playMidi(root, 0, 0.95, 0.34);
        playMidi(root + choice.semis, 0.48, 0.95, 0.5);
      },
    });
  }
  return questions;
}

function playPhrase(midis: number[], when: number) {
  midis.forEach((midi, index) => playMidi(midi, when + index * 0.32, 0.9, 0.26));
}

function playCadence(first: number[], middle: number[], last: number[], when: number) {
  playMidis(first, 0.015, when);
  playMidis(middle, 0.015, when + 0.7);
  playMidis(last, 0.015, when + 1.4);
}

type Props = {
  mode: EarMode;
  rounds?: number;
  onDone?: (correct: number, total: number) => void;
};

export function EarTrainer({ mode, rounds = 4, onDone }: Props) {
  if (mode === "match") return <MatchEar rounds={rounds} onDone={onDone} />;
  return <QuizEar mode={mode} rounds={rounds} onDone={onDone} />;
}

function QuizEar({ mode, rounds = 4, onDone }: Props & { mode: Mode }) {
  const [seed, setSeed] = useState(0);
  // Built after mount. Math.random during render disagreed with the server HTML.
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const alive = useRef(true);
  const timer = useRef(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    setQuestions(makeQuestions(mode, rounds));
    setIndex(0);
    setCorrect(0);
    setPicked(null);
    setFinished(false);
    return () => window.clearTimeout(timer.current);
  }, [mode, rounds, seed]);

  function choose(id: string) {
    if (!question || picked || finished) return;
    setPicked(id);
    const hit = id === question.answer;
    const nextCorrect = correct + (hit ? 1 : 0);
    if (hit) setCorrect(nextCorrect);
    window.clearTimeout(timer.current);
    const nextIndex = index + 1;
    const total = questions.length;
    timer.current = window.setTimeout(() => {
      // Leaving the lesson mid-answer used to mark the next step finished.
      if (!alive.current) return;
      if (nextIndex >= total) {
        setFinished(true);
        if (majority(nextCorrect, total)) onDone?.(nextCorrect, total);
        return;
      }
      setPicked(null);
      setIndex(nextIndex);
    }, 700);
  }

  if (!question) {
    return <p className="text-sm text-muted">Getting the round ready…</p>;
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {finished ? "Round done" : `${index + 1} of ${questions.length}`}
        </p>
        <p className="text-sm tabular-nums text-brass">
          {finished ? `${correct} of ${questions.length}` : `${correct} right`}
        </p>
      </div>
      <p className="mt-2 text-base text-fg">{finished ? null : question.prompt}</p>
      {!finished && (
        <>
          <button
            type="button"
            onClick={question.play}
            className="mt-4 min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
          >
            Play
          </button>
          <div className="mt-3 grid gap-2">
            {question.options.map((option) => {
              const show = picked !== null;
              const isAnswer = option.id === question.answer;
              const isPick = option.id === picked;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => choose(option.id)}
                  className={cn(
                    "min-h-11 rounded-lg border px-3 text-left text-sm",
                    !show && "border-line bg-bg-raised text-fg",
                    show && isAnswer && "border-brass bg-brass text-brass-ink",
                    show && isPick && !isAnswer && "border-line bg-surface-2 text-muted",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      )}
      {finished && (
        <button
          type="button"
          onClick={() => setSeed((value) => value + 1)}
          className="mt-4 min-h-11 rounded-full border border-line px-5 text-sm text-fg"
        >
          Another round
        </button>
      )}
    </div>
  );
}

/** Octave-tolerant cents, folded into ±6 semitones of the target. */
function centsFrom(hz: number, targetMidi: number): number {
  let delta = freqToMidi(hz) - targetMidi;
  delta = ((delta + 6) % 12 + 12) % 12 - 6;
  return delta * 100;
}

function MatchEar({ rounds, onDone }: { rounds: number; onDone?: (correct: number, total: number) => void }) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [phase, setPhase] = useState<"idle" | "listen" | "result" | "done">("idle");
  const [cents, setCents] = useState<number | null>(null);
  const [hit, setHit] = useState(false);
  const [denied, setDenied] = useState(false);
  const [name, setName] = useState(BASIC_INTERVALS[0].name);
  const intervalRef = useRef(BASIC_INTERVALS[0]);
  const rootRef = useRef(64);
  const stopRef = useRef<(() => void) | null>(null);
  const hits = useRef(0);
  const stable = useRef(0);
  const locked = useRef(false);

  useEffect(() => () => stopRef.current?.(), []);

  function deal() {
    const choice = BASIC_INTERVALS[Math.floor(Math.random() * BASIC_INTERVALS.length)];
    intervalRef.current = choice;
    rootRef.current = 60 + Math.floor(Math.random() * 5);
    setName(choice.name);
    setCents(null);
    setHit(false);
    setDenied(false);
    setPhase("idle");
  }

  useEffect(() => {
    deal();
    // A new index is a new interval. deal reads refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  function stopMic() {
    stopRef.current?.();
    stopRef.current = null;
  }

  function playPair() {
    const root = rootRef.current;
    playMidi(root, 0, 0.95, 0.34);
    playMidi(root + intervalRef.current.semis, 0.48, 0.95, 0.55);
  }

  async function listen() {
    stopMic();
    locked.current = false;
    stable.current = 0;
    setDenied(false);
    setCents(null);
    try {
      const stop = await startPitchListener((hz) => {
        if (hz === null || locked.current) return;
        const next = centsFrom(hz, rootRef.current + intervalRef.current.semis);
        setCents(Math.round(next));
        if (Math.abs(next) <= 45) {
          stable.current += 1;
          if (stable.current >= 4) {
            locked.current = true;
            stop();
            stopRef.current = null;
            hits.current += 1;
            setCorrect(hits.current);
            setHit(true);
            setPhase("result");
          }
        } else {
          stable.current = 0;
        }
      });
      stopRef.current = stop;
      setPhase("listen");
    } catch {
      setDenied(true);
      setPhase("listen");
    }
  }

  useEffect(() => {
    if (phase !== "listen" || denied) return;
    const timer = window.setTimeout(() => {
      if (locked.current) return;
      locked.current = true;
      stopMic();
      setHit(false);
      setPhase("result");
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [phase, denied, index]);

  function moveOn() {
    stopMic();
    const next = index + 1;
    if (next >= rounds) {
      setPhase("done");
      if (majority(hits.current, rounds)) onDone?.(hits.current, rounds);
      return;
    }
    setIndex(next);
  }

  function again() {
    stopMic();
    hits.current = 0;
    setCorrect(0);
    setIndex(0);
    setPhase("idle");
    deal();
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{phase === "done" ? "Round done" : `${index + 1} of ${rounds}`}</p>
        <p className="text-sm tabular-nums text-brass">
          {phase === "done" ? `${correct} of ${rounds}` : `${correct} right`}
        </p>
      </div>
      <p className="mt-2 text-base text-fg">
        {phase === "result"
          ? hit
            ? `${name}. Close enough.`
            : `${name}. ${cents === null ? "No note landed." : `${cents > 0 ? "+" : ""}${cents} cents.`}`
          : phase === "done"
            ? null
            : "Sing or play the second note. The name comes after."}
      </p>
      {phase !== "done" && phase !== "result" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={playPair}
            className="min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
          >
            Play
          </button>
          <button
            type="button"
            onClick={() => void listen()}
            className="min-h-11 rounded-full border border-line px-5 text-sm text-fg"
          >
            {phase === "listen" && !denied ? "Listening" : "Sing it back"}
          </button>
          <button type="button" onClick={moveOn} className="min-h-11 rounded-full border border-line px-5 text-sm text-muted">
            Move on
          </button>
        </div>
      )}
      {phase === "listen" && !denied && (
        <p className="mt-3 text-sm tabular-nums text-muted">
          {cents === null ? "Waiting for a note" : `${cents > 0 ? "+" : ""}${cents} cents`}
        </p>
      )}
      {denied && phase !== "done" && (
        <p className="mt-3 text-sm text-muted">The microphone is blocked. Move on — this one will not count.</p>
      )}
      {phase === "result" && (
        <button type="button" onClick={moveOn} className="mt-4 min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink">
          Next
        </button>
      )}
      {phase === "done" && (
        <button type="button" onClick={again} className="mt-4 min-h-11 rounded-full border border-line px-5 text-sm text-fg">
          Another round
        </button>
      )}
    </div>
  );
}
