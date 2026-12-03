import { handle } from "@/lib/api";
import { findQuote } from "@/lib/db";
import { standaloneHtml } from "@/lib/quote-html";

export const GET = (_req: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const quote = await findQuote((await params).id);
    if (!quote) return new Response("Quote not found", { status: 404 });
    const name = `Quote-${quote.number}-${quote.customer.name}`.replace(/[^a-zA-Z0-9-]+/g, "_");
    return new Response(standaloneHtml(quote), {
      headers: { "Content-Type": "text/html; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.html"` },
    });
  });
