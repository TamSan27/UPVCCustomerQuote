"use client";
import { useEffect, useRef } from "react";
import { bindOpening, sashTransform } from "@/lib/opening";
import { QUOTE_CSS, quoteBody } from "@/lib/quote-html";
import type { Quote } from "@/lib/types";

export function PrintButton() {
  return <button className="btn btn-primary" onClick={() => window.print()}>Print / Save as PDF</button>;
}

// quoteBody escapes every user-entered value.
export function QuoteDocument({ quote }: { quote: Quote }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => bindOpening(ref.current!, sashTransform), []);
  return (
    <div ref={ref} className="mx-auto max-w-[1100px] bg-white shadow print:shadow-none">
      <style>{QUOTE_CSS}</style>
      <div dangerouslySetInnerHTML={{ __html: quoteBody(quote) }} />
    </div>
  );
}
