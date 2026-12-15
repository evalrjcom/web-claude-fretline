import { createFileRoute, Link } from "@tanstack/react-router";
import { LessonPlayer } from "@/components/lesson-player";
import { lessonById } from "@/lib/guitar/curriculum";

export const Route = createFileRoute("/learn/$lessonId")({
  component: LearnPage,
});

function LearnPage() {
  const { lessonId } = Route.useParams();
  const lesson = lessonById(lessonId);
  if (!lesson) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl text-fg">That lesson is not in the book.</h1>
        <Link to="/path" className="mt-4 inline-flex min-h-11 items-center text-brass">
          Back to the path
        </Link>
      </main>
    );
  }
  return <LessonPlayer key={lesson.id} lesson={lesson} />;
}
