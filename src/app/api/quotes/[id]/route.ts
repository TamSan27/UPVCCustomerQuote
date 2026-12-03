import { handle } from "@/lib/api";
import { findQuote, QuoteModel } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };
const notFound = () => Response.json({ error: "Quote not found" }, { status: 404 });

export const GET = (_req: Request, { params }: Ctx) =>
  handle(async () => {
    const quote = await findQuote((await params).id);
    return quote ? Response.json(quote) : notFound();
  });

export const DELETE = (_req: Request, { params }: Ctx) =>
  handle(async () => {
    const quote = await findQuote((await params).id);
    if (!quote) return notFound();
    await QuoteModel.deleteOne({ _id: quote.id });
    return new Response(null, { status: 204 });
  });
