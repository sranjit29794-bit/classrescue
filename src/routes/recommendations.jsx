import { createFileRoute } from "@tanstack/react-router";
import Recommendations from "@/pages/Recommendations";

export const Route = createFileRoute("/recommendations")({
  head: () => ({
    meta: [{ title: "Recommendations · ClassRescue" }],
  }),
  component: Recommendations,
});