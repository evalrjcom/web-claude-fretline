import { createFileRoute, Link } from "@tanstack/react-router";
import { LESSONS, LEVELS, lessonIndex } from "@/lib/guitar/curriculum";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/path")({
  component: PathPage,
});

function PathPage() {
  const completed = useProgress((state) => state.completed);
  const done = new Set(completed);
  const reset = useProgress((state) => state.reset);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <p className="text-sm text-brass">The path</p>
      <h1 className="mt-2 text-4xl text-fg">Beginner to advanced</h1>
      <p className="mt-3 max-w-xl text-muted">
        Nothing is locked. Foundations is the right start if the open strings are not automatic yet.
      </p>
      <p className="mt-4 text-sm tabular-nums text-faint">
        {done.size} of {LESSONS.length} lessons marked complete
      </p>

      <div className="mt-8 space-y-10">
        {LEVELS.map((level) => (
          <section key={level.id} id={level.id}>
            <h2 className="text-2xl text-fg">{level.label}</h2>
            <p className="mt-1 text-sm text-muted">{level.blurb}</p>
            <ol className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line">
              {LESSONS.filter((lesson) => lesson.level === level.id).map((lesson) => {
                const complete = done.has(lesson.id);
                // The circle used to restart at 1 in every level, so four lessons were "1".
                const place = lessonIndex(lesson.id) + 1;
                return (
                  <li key={lesson.id}>
                    <Link
                      to="/learn/$lessonId"
                      params={{ lessonId: lesson.id }}
                      className="flex min-h-16 items-center gap-3 bg-bg-raised px-4 py-3"
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm tabular-nums",
                          complete ? "border-brass bg-brass text-brass-ink" : "border-line text-muted",
                        )}
                      >
                        {place}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-base text-fg">{lesson.title}</span>
                        <span className="mt-0.5 block truncate text-sm text-muted">{lesson.summary}</span>
                      </span>
                      <span className="ml-auto shrink-0 text-sm tabular-nums text-faint">{lesson.minutes}m</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      {done.size > 0 && (
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Clear every completed lesson on this device?")) reset();
          }}
          className="mt-8 min-h-11 text-sm text-faint underline"
        >
          Reset progress
        </button>
      )}
    </main>
  );
}
