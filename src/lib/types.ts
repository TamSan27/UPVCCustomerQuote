import { z } from "zod";
import { getDesign, SHEET_RATES } from "./catalog";
import { FRAME_COLOURS, GLASS_TYPES, type FrameColour, type GlassType } from "./render";

const text = (max: number) => z.string().trim().max(max);

// Applied while typing, so the characters never appear.
export const cleanName = (value: string) => value.replace(/\p{Nd}/gu, "");
export function cleanPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 10 && value.trim().startsWith("+91")) digits = digits.slice(2); // pasted with the country code
  return digits.slice(0, 10);
}

export const itemSchema = z.object({
  designId: z.string().refine((id) => !!getDesign(id), "Unknown design"),
  code: text(20),
  width: z.number().positive().max(100000),
  height: z.number().positive().max(100000),
  unit: z.enum(["ft", "mm", "in"]),
  qty: z.number().int().min(1).max(10000),
  rate: z.number().min(0).max(1000000),
  profile: text(60),
  colour: z.enum(Object.keys(FRAME_COLOURS) as [FrameColour, ...FrameColour[]]),
  glass: z.enum(Object.keys(GLASS_TYPES) as [GlassType, ...GlassType[]]),
});

export const quoteInputSchema = z.object({
  customer: z.object({ name: text(120).min(1, "Party name is mandatory").regex(/^\P{Nd}*$/u, "Party name cannot contain numbers"),
    site: text(160),
    phone: z.string().trim().regex(/^(\d{10})?$/, "Phone number must be 10 digits"),
  }),
  items: z.array(itemSchema).min(1, "Add at least one item").max(200),
});

export const settingsSchema = z.object({
  company: z.object({
    name: text(120).min(1), tagline: text(160), phones: text(160), address: text(240), email: text(120), distributor: text(160),
  }),
  gstPct: z.number().min(0).max(100),
  rates: z.record(z.string(), z.number().min(0).max(1000000)),
  notes: text(2000),
  terms: text(4000),
});

export type QuoteItem = z.infer<typeof itemSchema>;
export type QuoteInput = z.infer<typeof quoteInputSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export interface Quote extends QuoteInput {
  id: string;
  number: string;
  date: string;
  gstPct: number;
  company: Settings["company"];
  notes: string;
  terms: string;
  total: number;
}

export const DEFAULT_SETTINGS: Settings = {
  company: {
    name: "SkyFrame Windows & Doors",
    tagline: "Made to measure UPVC doors and windows",
    phones: "00000 00000",
    address: "12 Sample Street, Sample Town - 000 000",
    email: "sales@example.com",
    distributor: "Sample Profiles Pvt. Ltd.",
  },
  gstPct: 18,
  rates: { ...SHEET_RATES },
  notes: "Open Frame Size 60*60 CF\nOpen Shutter Size 78*60 CS\nFriction Stay 304\nGlass 4MM Pinhead Glass",
  terms: [
    "Delivery charge",
    "Brand Name: Sample Profiles",
    "The window measurements mentioned in the quote are fixed as per the size given and not as per the measurement of the individual sites",
    "Unloading, safe storage of materials, scaffolding and shifting of materials to work site under client's account",
    "Validity: 15-20 days from the date of offer",
    "Delivery within two weeks, Payment 100% advance",
  ].join("\n"),
};

// The first version shipped a real-looking company as its sample. Settings and quotes saved with it show the new sample.
export function replaceOldSample<T extends { company: Settings["company"]; terms: string }>(data: T): T {
  if (data.company?.name !== "Greener UPVC Systems") return data;
  return { ...data, company: DEFAULT_SETTINGS.company, terms: data.terms.replace("Brand Name: Sarvesh", "Brand Name: Sample Profiles") };
}
