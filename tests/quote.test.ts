import { describe, expect, it } from "vitest";
import { CATEGORIES, DESIGNS, getDesign, searchDesigns } from "../src/lib/catalog";
import { priceQuote, toFeet } from "../src/lib/pricing";
import { quoteBody, standaloneHtml } from "../src/lib/quote-html";
import { renderDesign } from "../src/lib/render";
import { checkLogin, createSession, validSession } from "../src/lib/auth";
import { cleanName, cleanPhone, DEFAULT_SETTINGS, quoteInputSchema, type Quote } from "../src/lib/types";

const line = (width: number, height: number, qty: number, rate: number) => ({ width, height, qty, rate, unit: "ft" as const });

describe("pricing", () => {
  // CD CONSTRUCTION quotation 248/2025-26
  const p = priceQuote([line(5.904, 4.264, 79, 324), line(3.936, 4.264, 23, 331), line(5.904, 6.888, 20, 279)], 18);
  it("matches the vendor's existing quotation", () => {
    expect(p.lines.map((l) => l.value.toFixed(2))).toEqual(["644370.49", "127769.77", "226920.48"]);
    expect(p.subTotal.toFixed(2)).toBe("999060.74");
    expect(p.gst.toFixed(2)).toBe("179830.93");
    expect(p.total).toBe(1178892);
    expect(p.totalArea.toFixed(2)).toBe("3188.14");
    expect(p.avgRate.toFixed(2)).toBe("369.77");
  });
  it("converts units", () => {
    expect(toFeet(1800, "mm")).toBeCloseTo(5.904);
    expect(toFeet(36, "in")).toBe(3);
  });
});

describe("catalogue", () => {
  it("has unique ids and a design and rate for every sub type", () => {
    expect(new Set(DESIGNS.map((d) => d.id)).size).toBe(DESIGNS.length);
    for (const [c, subs] of Object.entries(CATEGORIES))
      for (const s of subs) expect(DESIGNS.some((d) => d.category === c && d.subtype === s), s).toBe(true);
    for (const d of DESIGNS) expect(DEFAULT_SETTINGS.rates[d.subtype], d.subtype).toBeGreaterThan(0);
  });
  it("renders every design without invalid numbers", () => {
    for (const d of DESIGNS) {
      const svg = renderDesign(d.spec, { width: d.width, height: d.height, open: 0.5 });
      expect(svg, d.name).toMatch(/^<svg.*<\/svg>$/);
      expect(svg, d.name).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  it("moves sliding and hinged sashes, not fixed ones", () => {
    expect(renderDesign("S(<,>)")).toContain('class="sash"');
    expect(renderDesign("C(CL,F)").match(/class="sash"/g)).toHaveLength(1);
    expect(renderDesign("C(DL,DR)", { open: 1 })).toContain('data-hinge="R"');
    expect(renderDesign("C(F,F)")).not.toContain('class="sash"');
  });
  it("uses the worksheet rates and still finds designs of old quotations", () => {
    expect(DEFAULT_SETTINGS.rates["Open Windows"]).toBe(450);
    expect(DEFAULT_SETTINGS.rates["UPVC Partition"]).toBe(480);
    expect(getDesign("W0-0")?.spec).toBe("F");
    expect(getDesign("D0-29")?.spec).toBe("GL");
  });
  it("searches", () => {
    expect(searchDesigns("sliding mesh").length).toBeGreaterThan(0);
    expect(searchDesigns("zzz")).toEqual([]);
  });
});

describe("sign in and customer fields", () => {
  it("accepts only the right login and an untampered, unexpired session", () => {
    expect(checkLogin("owner", "owner1234")).toBe(true);
    expect(checkLogin("owner", "owner123")).toBe(false);
    expect(checkLogin(undefined, undefined)).toBe(false);
    const session = createSession(0);
    expect(validSession(session, 1000)).toBe(true);
    expect(validSession(session, 13 * 60 * 60 * 1000)).toBe(false);
    expect(validSession(`9${session}`, 1000)).toBe(false);
    expect(validSession(undefined)).toBe(false);
  });
  it("keeps numbers out of names and limits phones to 10 digits", () => {
    expect(cleanName("Ravi 2 Kumar9")).toBe("Ravi  Kumar");
    expect(cleanPhone("98765-43210 99")).toBe("9876543210");
    expect(cleanPhone("+91 98765 43210")).toBe("9876543210");
    const customer = quoteInputSchema.shape.customer;
    expect(customer.safeParse({ name: "Ravi", site: "", phone: "" }).success).toBe(true);
    expect(customer.safeParse({ name: "Ravi2", site: "", phone: "" }).success).toBe(false);
    expect(customer.safeParse({ name: "Ravi", site: "", phone: "12345" }).success).toBe(false);
  });
});

describe("quotation document", () => {
  it("can open doors in the downloaded file", () => {
    const door = DESIGNS.find((d) => d.spec === "DL")!;
    const html = standaloneHtml({ id: "1", number: "1", date: "2026-12-03T00:00:00Z", customer: { name: "a", site: "", phone: "" }, items: [{ designId: door.id, code: "D1", width: 3, height: 7, unit: "ft", qty: 1, rate: 400, profile: "60CF", colour: "white", glass: "clear" }], gstPct: 18, company: DEFAULT_SETTINGS.company, notes: "", terms: "", total: 1 });
    expect(html).toContain("data-open");
    const script = html.split("<script>")[1].split("</script>")[0];
    expect(() => new Function(script)).not.toThrow();
  });
  const item = { designId: DESIGNS[0].id, code: "<img>", width: 3, height: 4, unit: "ft" as const, qty: 1, rate: 100, profile: "60CF", colour: "white" as const, glass: "pinhead" as const };
  const customer = { name: "<script>x</script>", site: "", phone: "" };
  it("escapes user input", () => {
    const q: Quote = { id: "1", number: "1/2026-27", date: "2026-12-03T00:00:00Z", customer, items: [item], gstPct: 18, company: DEFAULT_SETTINGS.company, notes: "", terms: "", total: 1416 };
    const html = quoteBody(q);
    expect(html).not.toContain("<script>x");
    expect(html).not.toContain("<img>");
  });
  it("rejects bad input", () => {
    expect(quoteInputSchema.safeParse({ customer, items: [item] }).success).toBe(true);
    expect(quoteInputSchema.safeParse({ customer, items: [{ ...item, designId: "nope" }] }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ customer, items: [{ ...item, width: -1 }] }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ customer, items: [] }).success).toBe(false);
  });
});
