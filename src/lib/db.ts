import mongoose, { Schema } from "mongoose";
import { DEFAULT_SETTINGS, replaceOldSample, type Quote, type Settings } from "./types";

const URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/upvc_quotes";

const cache = globalThis as unknown as { mongo?: Promise<typeof mongoose> };
export function connect() {
  cache.mongo ??= mongoose.connect(URI, { serverSelectionTimeoutMS: 20000 }).catch((e) => {
    cache.mongo = undefined;
    throw e;
  });
  return cache.mongo;
}

const quoteSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    date: String,
    customer: { name: String, site: String, phone: String },
    items: [{ _id: false, designId: String, code: String, width: Number, height: Number, unit: String, qty: Number, rate: Number, profile: String, colour: String, glass: String }],
    gstPct: Number,
    company: Schema.Types.Mixed,
    notes: String,
    terms: String,
    total: Number,
  },
  { timestamps: true },
);
const settingsSchema = new Schema({ _id: String, data: Schema.Types.Mixed }, { minimize: false });
const counterSchema = new Schema({ _id: String, seq: Number });

export const QuoteModel = mongoose.models.Quote || mongoose.model("Quote", quoteSchema);
export const SettingsModel = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
const CounterModel = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

export async function getSettings(): Promise<Settings> {
  await connect();
  const doc = await SettingsModel.findById("main").lean<{ data: Settings }>();
  if (!doc) return DEFAULT_SETTINGS;
  return replaceOldSample({ ...DEFAULT_SETTINGS, ...doc.data, rates: { ...DEFAULT_SETTINGS.rates, ...doc.data.rates } });
}

// "12/2026-27": a running number per Indian financial year (April to March).
export async function nextQuoteNumber(now: Date) {
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const fy = `${start}-${String(start + 1).slice(2)}`;
  const c = await CounterModel.findOneAndUpdate({ _id: fy }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  return `${c.seq}/${fy}`;
}

export function toQuote(doc: Record<string, unknown>): Quote {
  const { _id, __v, createdAt, updatedAt, ...rest } = doc;
  void __v; void createdAt; void updatedAt;
  return replaceOldSample(JSON.parse(JSON.stringify({ ...rest, id: String(_id) })) as Quote);
}

export async function findQuote(id: string): Promise<Quote | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await connect();
  const doc = await QuoteModel.findById(id).lean<Record<string, unknown>>();
  return doc ? toQuote(doc) : null;
}
