import { createFileRoute, Link } from "@tanstack/react-router";
import { AudioLines, Guitar, Mic, Timer } from "lucide-react";
import type { ReactNode } from "react";
import { LESSONS, LEVELS, lessonIndex } from "@/lib/guitar/curriculum";
import { STRING_FULL } from "@/lib/guitar/theory";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const completed = useProgress((state) => state.completed);
  const lastLessonId = useProgress((state) => state.lastLessonId);
  const misses = useProgress((state) => state.misses);
  const stuck = misses.find((miss) => miss.count >= 2);
  const done = new Set(completed);
  const resume =
    LESSONS.find((lesson) => lesson.id === lastLessonId && !done.has(lesson.id)) ??
    LESSONS.find((lesson) => !done.has(lesson.id)) ??
    LESSONS[0];
  const resumeIndex = lessonIndex(resume.id);
  // A started lesson with nothing completed yet used to keep the label "Start".
  const cardLabel = done.has(resume.id) ? "Review" : lastLessonId === resume.id || done.size > 0 ? "Continue" : "Start";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <p className="text-sm text-brass">Guitar studio</p>
      <h1 className="mt-2 max-w-xl text-4xl text-fg md:text-5xl">The neck, taught properly.</h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
        Twenty-four lessons from the first open string to a solo you can repeat. A fretboard, a metronome, a
        tuner, and an ear. No account. Progress stays on this device.
      </p>

      <Link
        to="/learn/$lessonId"
        params={{ lessonId: resume.id }}
        className="mt-8 block rounded-lg border border-line bg-surface p-5"
      >
        <p className="text-sm text-brass">{cardLabel}</p>
        <p className="mt-1 font-display text-3xl text-fg">{resume.title}</p>
        <p className="mt-2 text-sm text-muted">
          Lesson {resumeIndex + 1} of {LESSONS.length} · {resume.summary}
        </p>
      </Link>

      <Link to="/practice" className="mt-3 block rounded-lg border border-line bg-bg-raised px-4 py-4">
        <p className="text-sm text-brass">Today's 15</p>
        <p className="mt-1 text-fg">Five on the click, five on the two chords, five on the phrase.</p>
      </Link>

      {stuck && (
        <Link to="/neck" className="mt-3 block rounded-lg border border-line bg-surface px-4 py-4">
          <p className="text-sm text-brass">The note that stuck</p>
          <p className="mt-1 text-fg">
            {STRING_FULL[stuck.string]}, fret {stuck.fret}
          </p>
        </Link>
      )}

      <div className="mt-6 grid gap-3">
        {LEVELS.map((level) => {
          const lessons = LESSONS.filter((lesson) => lesson.level === level.id);
          const count = lessons.filter((lesson) => done.has(lesson.id)).length;
          return (
            <Link
              key={level.id}
              to="/path"
              hash={level.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-bg-raised px-4 py-3"
            >
              <span>
                <span className="block text-base text-fg">{level.label}</span>
                <span className="mt-1 block text-sm text-muted">{level.blurb}</span>
              </span>
              <span className="shrink-0 text-sm tabular-nums text-brass">
                {count}/{lessons.length}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <ToolLink to="/bench" tool="tuner" icon={<Mic size={18} aria-hidden />} label="Tuner" detail="References follow the tuning" />
        <ToolLink to="/bench" tool="metronome" icon={<Timer size={18} aria-hidden />} label="Metronome" detail="4/4, 3/4, and 6/8" />
        <ToolLink to="/bench" tool="ear" icon={<AudioLines size={18} aria-hidden />} label="Ear" detail="Name it, or sing it back" />
        <ToolLink to="/neck" icon={<Guitar size={18} aria-hidden />} label="Neck" detail="Chords, scales, tunings" />
      </div>
    </main>
  );
}

function ToolLink({
  to,
  tool,
  icon,
  label,
  detail,
}: {
  to: "/bench" | "/neck";
  tool?: "metronome" | "tuner" | "ear";
  icon: ReactNode;
  label: string;
  detail: string;
}) {
  const className = "rounded-lg border border-line bg-surface px-4 py-3";
  const body = (
    <>
      <span className="flex items-center gap-2 text-fg">
        {icon}
        {label}
      </span>
      <span className="mt-1 block text-sm text-muted">{detail}</span>
    </>
  );
  if (to === "/neck") {
    return (
      <Link to="/neck" className={className}>
        {body}
      </Link>
    );
  }
  return (
    <Link to="/bench" search={{ tool: tool ?? "metronome" }} className={className}>
      {body}
    </Link>
  );
}
