import { z } from "zod";
import { ALL_SUBTYPES, getDesign } from "./catalog";
import { FRAME_COLOURS, GLASS_TYPES, type FrameColour, type GlassType } from "./render";

const text = (max: number) => z.string().trim().max(max);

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
  customer: z.object({ name: text(120).min(1, "Party name is required"), site: text(160), phone: text(30) }),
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

// Starting rates in Rs per sqft, in sub type order. Only the casement figure is based on a real
// quotation (Rs 279-331); the others are placeholders to be corrected under Settings.
const START_RATES = [250, 325, 340, 380, 330, 300, 360, 420, 400, 400, 300, 280, 350];

export const DEFAULT_SETTINGS: Settings = {
  company: {
    name: "Greener UPVC Systems",
    tagline: "High Quality UPVC Doors & Windows",
    phones: "98429 44777, 88254 66464, 98659 73537",
    address: "152/3, V. Nall Road, Villarasampatty (P.O), ERODE - 638 107.",
    email: "greenerupvcsystems@gmail.com",
    distributor: "Sarvesh UPVC Profiles India Pvt. Ltd.",
  },
  gstPct: 18,
  rates: Object.fromEntries(ALL_SUBTYPES.map((s, i) => [s, START_RATES[i] ?? 300])),
  notes: "Open Frame Size 60*60 CF\nOpen Shutter Size 78*60 CS\nFriction Stay 304\nGlass 4MM Pinhead Glass",
  terms: [
    "Delivery charge",
    "Brand Name: Sarvesh",
    "The window measurements mentioned in the quote are fixed as per the size given and not as per the measurement of the individual sites",
    "Unloading, safe storage of materials, scaffolding and shifting of materials to work site under client's account",
    "Validity: 15-20 days from the date of offer",
    "Delivery within two weeks, Payment 100% advance",
  ].join("\n"),
};
