import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ChordDiagram } from "@/components/chord-diagram";
import { EarTrainer } from "@/components/ear-trainer";
import { Fretboard, type FretMark, type PlayCue } from "@/components/fretboard";
import { PhrasePlayer } from "@/components/phrase-player";
import { StrumCoach } from "@/components/strum-coach";
import { playMidis, playSequence } from "@/lib/guitar/audio";
import { chordById, shapeMidis } from "@/lib/guitar/chords";
import {
  LESSONS,
  lessonIndex,
  nextLesson,
  type Choose,
  type Find,
  type Lesson,
  type Step,
} from "@/lib/guitar/curriculum";
import { STANDARD_TUNING, pcOf, scaleById, type ScaleId } from "@/lib/guitar/theory";
import { majority, MOTIF, PORCH, STRUM_PASS } from "@/lib/guitar/practice";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const booted = useRef(false);
  const completed = useProgress((state) => state.completed.includes(lesson.id));

  useEffect(() => {
    booted.current = false;
    const apply = () => {
      // A later rehydrate must not yank the learner off the step they already opened.
      if (booted.current) return;
      booted.current = true;
      const state = useProgress.getState();
      const done = Array.isArray(state.completed) && state.completed.includes(lesson.id);
      const saved = state.step[lesson.id];
      const nextIndex = typeof saved === "number" && Number.isInteger(saved) ? saved : 0;
      setStepIndex(done ? 0 : Math.min(Math.max(0, nextIndex), Math.max(0, lesson.steps.length - 1)));
      setHydrated(true);
    };
    const unsub = useProgress.persist.onFinishHydration(apply);
    if (useProgress.persist.hasHydrated()) apply();
    return () => {
      unsub();
    };
  }, [lesson.id, lesson.steps.length]);

  const step = lesson.steps[stepIndex];
  if (!step) {
    return (
      <article className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl text-fg">This lesson has no steps yet.</h1>
      </article>
    );
  }
  const review = completed;
  const gated = step.kind !== "teach" && !review;
  const following = nextLesson(lesson.id);
  const place = lessonIndex(lesson.id) + 1;
  const showNext = completed && stepIndex === lesson.steps.length - 1;

  function advance() {
    const next = stepIndex + 1;
    useProgress.getState().completeThrough(lesson.id, next, lesson.steps.length);
    if (next >= lesson.steps.length) {
      setStepIndex(lesson.steps.length - 1);
      setCleared(true);
      return;
    }
    setStepIndex(next);
    setCleared(false);
  }

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <p className="text-sm text-brass">
        {labelFor(lesson.level)} · {place} of {LESSONS.length} · {lesson.minutes} min
      </p>
      <h1 className="mt-1 text-3xl text-fg md:text-4xl">{lesson.title}</h1>
      <p className="mt-2 max-w-xl text-muted">{lesson.summary}</p>
      <div className="mt-4 flex gap-1">
        {lesson.steps.map((item, index) => (
          <span
            key={`${lesson.id}-${item.kind}-${index}`}
            className={cn("h-1 flex-1 rounded-full transition-colors duration-300", index <= stepIndex ? "bg-brass" : "bg-line")}
          />
        ))}
      </div>
      <p className="mt-3 text-sm tabular-nums text-faint">
        Step {stepIndex + 1} of {lesson.steps.length}
        {completed ? " · completed" : ""}
      </p>

      <div className="mt-6">
        {hydrated ? (
          <div key={`${lesson.id}-${stepIndex}`} className="phase-in">
            <StepBody step={step} onClear={() => setCleared(true)} onReady={setCleared} />
          </div>
        ) : (
          <p className="text-muted">Opening the lesson…</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!hydrated || stepIndex === 0}
          onClick={() => {
            setStepIndex((value) => Math.max(0, value - 1));
            setCleared(false);
          }}
          className="min-h-11 rounded-full border border-line px-4 text-sm text-fg disabled:opacity-40"
        >
          Back
        </button>
        {stepIndex < lesson.steps.length - 1 || !showNext ? (
          <button
            type="button"
            disabled={!hydrated || (gated && !cleared)}
            onClick={advance}
            className="min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink disabled:opacity-40"
          >
            {stepIndex === lesson.steps.length - 1 ? "Complete lesson" : "Continue"}
          </button>
        ) : null}
        {showNext && following && (
          <Link
            to="/learn/$lessonId"
            params={{ lessonId: following.id }}
            className="inline-flex min-h-11 items-center rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
          >
            Next: {following.title}
          </Link>
        )}
        {showNext && !following && (
          <Link
            to="/path"
            className="inline-flex min-h-11 items-center rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
          >
            Back to the path
          </Link>
        )}
      </div>
      {gated && !cleared && <p className="mt-3 text-sm text-faint">Finish this step to continue.</p>}
    </article>
  );
}

function labelFor(level: Lesson["level"]): string {
  if (level === "foundations") return "Foundations";
  if (level === "early") return "Early player";
  if (level === "intermediate") return "Intermediate";
  return "Advanced";
}

function StepBody({
  step,
  onClear,
  onReady,
}: {
  step: Step;
  onClear: () => void;
  onReady: (ready: boolean) => void;
}) {
  if (step.kind === "teach") return <TeachStep step={step} />;
  if (step.kind === "find") return <FindStep step={step} onClear={onClear} />;
  if (step.kind === "choose") return <ChooseStep step={step} onClear={onClear} />;
  if (step.kind === "strum") {
    return (
      <div>
        <p className="mb-4 leading-relaxed text-fg">{step.intro}</p>
        <StrumCoach
          bpm={step.bpm}
          pattern={step.pattern}
          bars={step.bars}
          changes={step.changes}
          onDone={(hits, total) => {
            if (total > 0 && hits / total >= STRUM_PASS) onClear();
          }}
        />
      </div>
    );
  }
  if (step.kind === "ear") {
    return (
      <div>
        <p className="mb-4 leading-relaxed text-fg">{step.intro}</p>
        <EarTrainer
          mode={step.mode}
          rounds={step.rounds}
          onDone={(correct, total) => {
            if (majority(correct, total)) onClear();
          }}
        />
      </div>
    );
  }
  return <CheckStep step={step} onReady={onReady} />;
}

function TeachStep({ step }: { step: Extract<Step, { kind: "teach" }> }) {
  const phrase = phraseOf(step);
  return (
    <div>
      {step.title && <h2 className="text-2xl text-fg">{step.title}</h2>}
      <div className={cn("space-y-3 leading-relaxed text-fg", step.title && "mt-3")}>
        {step.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {step.callout && (
        <pre className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface px-4 py-3 font-sans text-sm whitespace-pre-wrap text-brass">
          {step.callout}
        </pre>
      )}
      {phrase && <PhrasePlayer notes={phrase.notes} name={phrase.name} />}
      {step.chordIds && step.chordIds.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-4">
          {step.chordIds.map((id) => {
            let shape;
            try {
              shape = chordById(id);
            } catch {
              return null;
            }
            return <HearChord key={id} shape={shape} />;
          })}
        </div>
      )}
      {step.scale && <ScaleBoard root={step.scale.root} scaleId={step.scale.scaleId} box={step.scale.box} />}
    </div>
  );
}

function HearChord({ shape }: { shape: ReturnType<typeof chordById> }) {
  const [sweep, setSweep] = useState(0);
  return (
    <div>
      <ChordDiagram shape={shape} sweep={sweep} />
      <button
        type="button"
        onClick={() => {
          playMidis(shapeMidis(shape.frets));
          setSweep((value) => value + 1);
        }}
        className="mt-1 min-h-11 w-full rounded-full border border-line text-sm text-fg"
      >
        Hear {shape.name}
      </button>
    </div>
  );
}

function phraseOf(step: Extract<Step, { kind: "teach" }>): { notes: typeof PORCH; name: string } | null {
  const text = `${step.callout ?? ""}\n${step.body.join("\n")}`;
  if (text.includes("Porch")) return { notes: PORCH, name: "Porch" };
  if (text.includes("Phrase 1")) return { notes: MOTIF, name: "Motif" };
  return null;
}

function ScaleBoard({
  root,
  scaleId,
  box,
}: {
  root: string;
  scaleId: ScaleId;
  box: { string: number; fret: number }[];
}) {
  const scale = scaleById(scaleId);
  const [cue, setCue] = useState<PlayCue | null>(null);
  const marks: FretMark[] = box.map((item) => {
    const interval = (((STANDARD_TUNING[item.string] + item.fret) % 12) - pcOf(root) + 12) % 12;
    return { ...item, role: interval === 0 ? "root" : "tone" };
  });
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {root} {scale.name}
        </p>
        <button
          type="button"
          onClick={() => {
            const ordered = [...box].sort(
              (a, b) => STANDARD_TUNING[a.string] + a.fret - (STANDARD_TUNING[b.string] + b.fret),
            );
            const seen = new Set<number>();
            const notes = ordered.filter((item) => {
              const midi = STANDARD_TUNING[item.string] + item.fret;
              if (seen.has(midi)) return false;
              seen.add(midi);
              return true;
            });
            playSequence(
              notes.map((item) => STANDARD_TUNING[item.string] + item.fret),
              0.16,
            );
            setCue({ id: Date.now(), notes, gap: 160 });
          }}
          className="min-h-11 rounded-full border border-line px-4 text-sm text-fg"
        >
          Play shape
        </button>
      </div>
      <Fretboard tuning={STANDARD_TUNING} marks={marks} rootName={root} fretCount={12} cue={cue} />
    </div>
  );
}

function FindStep({ step, onClear }: { step: Find; onClear: () => void }) {
  const [index, setIndex] = useState(0);
  const [, setMisses] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [shake, setShake] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const indexRef = useRef(0);
  const solvedRef = useRef(false);
  const target = step.targets[index];

  function select(string: number, fret: number) {
    if (solvedRef.current) return;
    const current = indexRef.current;
    const currentTarget = step.targets[current];
    if (!currentTarget) return;
    if (string === currentTarget.string && fret === currentTarget.fret) {
      setShake(null);
      const next = current + 1;
      if (next >= step.targets.length) {
        solvedRef.current = true;
        setSolved(true);
        onClear();
        return;
      }
      // The tab phrase taps the same fret twice. Waiting for a re-render dropped the second tap.
      indexRef.current = next;
      setIndex(next);
      setMisses(0);
      setReveal(false);
      return;
    }
    setMisses((value) => {
      const nextMisses = value + 1;
      if (nextMisses >= 2) queueMicrotask(() => setReveal(true));
      return nextMisses;
    });
    setShake(`${string}:${fret}`);
    useProgress.getState().noteMiss(currentTarget.string, currentTarget.fret);
  }

  const marks: FretMark[] = [];
  if (target && (reveal || solved)) marks.push({ string: target.string, fret: target.fret, role: "target" });

  return (
    <div>
      <p className="leading-relaxed text-fg">{step.intro}</p>
      <p key={solved ? "solved" : target?.prompt} className="phase-in mt-4 font-display text-2xl text-fg">
        {solved ? "That is the shape." : target?.prompt}
      </p>
      <p className="mt-1 text-sm tabular-nums text-faint">
        {Math.min(index + (solved ? 1 : 0), step.targets.length)} of {step.targets.length}
        {reveal && !solved ? " · the note is marked" : ""}
      </p>
      <div className="mt-4">
        <Fretboard
          tuning={STANDARD_TUNING}
          fretCount={12}
          marks={marks}
          shakeKey={shake}
          onSelect={select}
          rootName="E"
          layout="vertical"
        />
      </div>
    </div>
  );
}

function ChooseStep({ step, onClear }: { step: Choose; onClear: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const locked = useRef(false);
  const solved = picked === step.answer;
  let heard: ReturnType<typeof chordById> | null = null;
  if (step.chordId) {
    try {
      heard = chordById(step.chordId);
    } catch {
      heard = null;
    }
  }

  return (
    <div>
      <p className="font-display text-2xl text-fg">{step.prompt}</p>
      {heard && (
        <button
          type="button"
          onClick={() => playMidis(shapeMidis(heard.frets))}
          className="mt-3 min-h-11 rounded-full border border-line px-4 text-sm text-fg"
        >
          Hear {heard.name}
        </button>
      )}
      <div className="mt-4 grid gap-2">
        {step.options.map((option) => {
          const isAnswer = option.id === step.answer;
          const isPick = option.id === picked;
          return (
            <button
              key={option.id}
              type="button"
              disabled={solved}
              onClick={() => {
                // solved is still false until the next paint, so a second tap could replace a right answer.
                if (locked.current || solved) return;
                locked.current = true;
                setPicked(option.id);
                if (option.id === step.answer) onClear();
                else setMisses((value) => value + 1);
              }}
              className={cn(
                "min-h-11 rounded-lg border px-3 text-left text-sm",
                solved && isAnswer && "border-brass bg-brass text-brass-ink",
                !solved && isPick && "border-line bg-surface-2 text-muted",
                !(solved && isAnswer) && !(isPick && !solved) && "border-line bg-surface text-fg",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {(solved || misses >= 2) && <p className="phase-in mt-3 text-sm leading-relaxed text-muted">{step.why}</p>}
    </div>
  );
}

function CheckStep({
  step,
  onReady,
}: {
  step: Extract<Step, { kind: "check" }>;
  onReady: (ready: boolean) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => step.items.map(() => false));
  return (
    <div>
      <p className="leading-relaxed text-fg">{step.intro}</p>
      <ul className="mt-4 grid gap-2">
        {step.items.map((item, index) => (
          <li key={item}>
            <button
              type="button"
              aria-pressed={checked[index]}
              onClick={() => {
                setChecked((current) => {
                  const next = current.map((value, itemIndex) => (itemIndex === index ? !value : value));
                  // A second tap before the next paint used to overwrite the other boxes.
                  queueMicrotask(() => onReady(next.length > 0 && next.every(Boolean)));
                  return next;
                });
              }}
              className={cn(
                "flex min-h-11 w-full items-start gap-3 rounded-lg border px-3 py-3 text-left text-sm",
                checked[index] ? "border-brass bg-surface text-fg" : "border-line bg-surface text-muted",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                  checked[index] ? "border-brass bg-brass text-brass-ink" : "border-line",
                )}
              >
                {checked[index] ? <Check className="check-in" size={12} aria-hidden /> : null}
              </span>
              {item}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
