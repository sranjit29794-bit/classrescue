import { createFileRoute } from "@tanstack/react-router";
import Schedule from "@/pages/Schedule";

export const Route = createFileRoute("/schedule")({
  head: () => ({
    meta: [{ title: "Schedule · ClassRescue" }],
  }),
  component: Schedule,
});
