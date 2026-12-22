import { createFileRoute } from "@tanstack/react-router";
import Disrupt from "@/pages/Disrupt";

export const Route = createFileRoute("/disrupt")({
  head: () => ({
    meta: [{ title: "Disruption Center · ClassRescue" }],
  }),
  component: Disrupt,
});