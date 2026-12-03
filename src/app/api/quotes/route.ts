import { handle } from "@/lib/api";
import { connect, getSettings, nextQuoteNumber, QuoteModel, toQuote } from "@/lib/db";
import { priceQuote } from "@/lib/pricing";
import { quoteInputSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

export const GET = () =>
  handle(async () => {
    await connect();
    const docs = await QuoteModel.find().sort({ createdAt: -1 }).limit(200).lean<Record<string, unknown>[]>();
    return Response.json(docs.map(toQuote));
  });

export const POST = (req: Request) =>
  handle(async () => {
    const input = quoteInputSchema.parse(await req.json());
    const settings = await getSettings();
    const now = new Date();
    // The total is computed here, never taken from the browser.
    // Company, GST and terms are copied so old quotes do not change when settings do.
    const doc = await QuoteModel.create({
      ...input,
      number: await nextQuoteNumber(now),
      date: now.toISOString(),
      gstPct: settings.gstPct,
      company: settings.company,
      notes: settings.notes,
      terms: settings.terms,
      total: priceQuote(input.items, settings.gstPct).total,
    });
    return Response.json(toQuote(doc.toObject()), { status: 201 });
  });
