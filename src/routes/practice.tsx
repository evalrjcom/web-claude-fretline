import { createFileRoute } from "@tanstack/react-router";
import { Fifteen } from "@/components/fifteen";

export const Route = createFileRoute("/practice")({
  component: Fifteen,
});
