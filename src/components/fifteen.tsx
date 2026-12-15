import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChangeClock } from "@/components/change-clock";
import { Metronome } from "@/components/metronome";
import { PhrasePlayer } from "@/components/phrase-player";
import { LESSONS } from "@/lib/guitar/curriculum";
import { lessonPlan } from "@/lib/guitar/practice";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/cn";

const BLOCK = 300;

export function Fifteen() {
  const completed = useProgress((state) => state.completed);
  const lastLessonId = useProgress((state) => state.lastLessonId);
  const done = new Set(completed);
  const lesson =
    LESSONS.find((item) => item.id === lastLessonId && !done.has(item.id)) ??
    LESSONS.find((item) => !done.has(item.id)) ??
    LESSONS[0];
  const plan = lessonPlan(lesson);
  const [phase, setPhase] = useState<0 | 1 | 2 | 3 | 4>(0);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <p className="text-sm text-brass">Today's 15</p>
      <h1 className="mt-2 text-4xl text-fg">Time, changes, then the phrase.</h1>
      <p className="mt-3 max-w-xl text-muted">
        Five minutes each, taken from {lesson.title}. Nothing new. The same three jobs.
      </p>
      <ol className="mt-5 grid grid-cols-3 gap-2">
        {["Time", "Changes", "Phrase"].map((label, index) => {
          const here = phase === index + 1;
          const past = phase > index + 1;
          return (
            <li key={label}>
              <div className={cn("h-1 rounded-full", past || here ? "bg-brass" : "bg-line")} />
              <p className={here ? "mt-2 text-sm text-brass" : "mt-2 text-sm text-faint"}>{label}</p>
            </li>
          );
        })}
      </ol>

      {phase === 0 && (
        <button
          type="button"
          onClick={() => setPhase(1)}
          className="mt-6 min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
        >
          Start today's 15
        </button>
      )}

      {phase === 1 && (
        <section key="time" className="phase-in mt-6">
          <p className="text-sm text-muted">Five minutes on the click at {plan.bpm}. Don't add notes.</p>
          <div className="mt-4">
            <Metronome initialBpm={plan.bpm} />
          </div>
          <Countdown key="c1" seconds={BLOCK} onDone={() => setPhase(2)} />
        </section>
      )}

      {phase === 2 && (
        <section key="changes" className="phase-in mt-6">
          <p className="mb-4 text-sm text-muted">Five minutes of the two chords in this lesson. Land them on beat one.</p>
          <ChangeClock
            chordA={plan.chords[0]}
            chordB={plan.chords[1]}
            bpm={plan.bpm}
            seconds={BLOCK}
            locked
            onFinished={() => setPhase(3)}
          />
        </section>
      )}

      {phase === 3 && (
        <section key="phrase" className="phase-in mt-6">
          <p className="text-sm text-muted">Five minutes of {plan.phraseName}. Slow, then a little faster. Stop when it repeats.</p>
          <PhrasePlayer notes={plan.phrase} name={plan.phraseName} bpm={plan.bpm} />
          <Countdown key="c3" seconds={BLOCK} onDone={() => setPhase(4)} />
        </section>
      )}

      {phase === 4 && (
        <section key="done" className="phase-in mt-6">
          <p className="font-display text-3xl text-fg">That's the fifteen.</p>
          <p className="mt-2 text-sm text-muted">Same thing tomorrow. Not a new scale.</p>
          <Link to="/learn/$lessonId" params={{ lessonId: lesson.id }} className="mt-4 inline-flex min-h-11 items-center text-brass">
            Back to {lesson.title}
          </Link>
        </section>
      )}
    </main>
  );
}

function Countdown({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [left, setLeft] = useState(seconds);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const started = performance.now();
    const timer = window.setInterval(() => {
      const remain = seconds - (performance.now() - started) / 1000;
      if (remain <= 0) {
        setLeft(0);
        window.clearInterval(timer);
        doneRef.current();
        return;
      }
      setLeft(remain);
    }, 250);
    return () => window.clearInterval(timer);
  }, [seconds]);
  const minutes = Math.floor(left / 60);
  const rest = Math.floor(left % 60);
  return (
    <p className="mt-4 text-sm tabular-nums text-faint">
      {minutes}:{rest.toString().padStart(2, "0")} left in this block
    </p>
  );
}
