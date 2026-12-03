import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton, QuoteDocument } from "@/components/QuoteView";
import { findQuote } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "Quotation" };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const quote = await findQuote((await params).id);
  if (!quote) notFound();
  return (
    <>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <PrintButton />
        <a className="btn" href={`/api/quotes/${quote.id}/html`}>Download interactive HTML</a>
        <Link className="btn" href={`/?from=${quote.id}`}>Revise as new quote</Link>
      </div>
      <QuoteDocument quote={quote} />
    </>
  );
}
