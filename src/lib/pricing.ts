export type Unit = "ft" | "mm" | "in";
// 3.28 ft per metre matches the vendor's sheet (1800 mm = 5.904 ft).
const TO_FEET: Record<Unit, number> = { ft: 1, mm: 3.28 / 1000, in: 1 / 12 };
export const toFeet = (v: number, unit: Unit) => v * TO_FEET[unit];
export const fromFeet = (v: number, unit: Unit) => Math.round((v / TO_FEET[unit]) * 1000) / 1000;

export interface PriceInput { width: number; height: number; unit: Unit; qty: number; rate: number }

// Nothing is rounded until the grand total, same as the existing quotations.
export function priceLine(i: PriceInput) {
  const widthFt = toFeet(i.width, i.unit);
  const heightFt = toFeet(i.height, i.unit);
  const area = widthFt * heightFt;
  const unitPrice = area * i.rate;
  return { widthFt, heightFt, area, totalArea: area * i.qty, unitPrice, value: unitPrice * i.qty };
}

export function priceQuote(items: PriceInput[], gstPct: number) {
  const lines = items.map(priceLine);
  const sum = (f: (l: (typeof lines)[number]) => number) => lines.reduce((s, l) => s + f(l), 0);
  const subTotal = sum((l) => l.value);
  const totalArea = sum((l) => l.totalArea);
  const gst = (subTotal * gstPct) / 100;
  const total = Math.round(subTotal + gst);
  return {
    lines, subTotal, gst, total, totalArea,
    qty: items.reduce((s, i) => s + i.qty, 0),
    roundOff: total - (subTotal + gst),
    avgRate: totalArea ? total / totalArea : 0,
  };
}

export const money = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
