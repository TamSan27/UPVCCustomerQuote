"use client";
import { QUOTE_CSS, quoteBody, slideCell } from "@/lib/quote-html";
import type { Quote } from "@/lib/types";

export function PrintButton() {
  return <button className="btn btn-primary" onClick={() => window.print()}>Print / Save as PDF</button>;
}

// quoteBody escapes every user-entered value.
export function QuoteDocument({ quote }: { quote: Quote }) {
  return (
    <div className="mx-auto max-w-[1100px] bg-white shadow print:shadow-none"
      onInput={(e) => {
        const el = e.target as HTMLInputElement;
        if (el.matches("[data-slide]")) slideCell(el);
      }}>
      <style>{QUOTE_CSS}</style>
      <div dangerouslySetInnerHTML={{ __html: quoteBody(quote) }} />
    </div>
  );
}
