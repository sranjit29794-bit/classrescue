import { createFileRoute } from "@tanstack/react-router";
import Timetable from "@/pages/Timetable";

export const Route = createFileRoute("/timetable")({
  head: () => ({
    meta: [{ title: "Live Timetable · ClassRescue" }],
  }),
  component: Timetable,
});