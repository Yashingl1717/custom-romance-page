import { createFileRoute } from "@tanstack/react-router";
import { BirthdayExperience } from "@/components/BirthdayExperience";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "A Birthday Surprise 💝" },
      { name: "description", content: "A romantic birthday surprise just for you." },
      { property: "og:title", content: "A Birthday Surprise 💝" },
      { property: "og:description", content: "A romantic birthday surprise just for you." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <BirthdayExperience />
      <Toaster theme="dark" position="top-center" />
    </>
  );
}
