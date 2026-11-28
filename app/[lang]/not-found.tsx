import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import NotFoundText from "./not-found-text";

export default function NotFound() {
  return (
    <section className="section flex min-h-[70vh] flex-col items-center justify-center pb-24 pt-40 text-center">
      <p className="font-display text-8xl font-semibold text-gold-500">404</p>
      <NotFoundText />
      <Button href="/" variant="secondary" className="mt-10">
        <ArrowRight className="h-4 w-4 rotate-180" /> Christ Embassy Nürnberg
      </Button>
    </section>
  );
}
