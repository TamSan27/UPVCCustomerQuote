// One template for both the on-screen / PDF quotation and the downloadable HTML file.
import { getDesign } from "./catalog";
import { canOpen, hasHinged, parseDesign } from "./design";
import { bindOpening, REST_OPEN, sashTransform } from "./opening";
import { money, priceQuote } from "./pricing";
import { GLASS_TYPES, renderDesign } from "./render";
import type { Quote } from "./types";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<li>${esc(l)}</li>`).join("");

// Navy and gold. Every text colour is at least 4.5:1 against its background (WCAG AA).
export const QUOTE_CSS = `
.q{font-family:'Segoe UI',system-ui,Arial,sans-serif;color:#172033;background:#fff;padding:20px;font-size:12px}
.q .band{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;background:linear-gradient(120deg,#14213d,#23365f);color:#fff;padding:18px 22px;border-radius:14px;border-bottom:5px solid #f2b441}
.q .brand{display:flex;align-items:center;gap:14px}
.q .brand svg{width:46px;height:46px;flex:none}
.q .band h1{margin:0;font-size:25px;font-weight:700;letter-spacing:.3px}
.q .tagline{color:#f2b441;font-weight:600}
.q .phones{text-align:right;font-weight:600}
.q h2{margin:16px 0 8px;font-size:15px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#14213d}
.q h3{font-size:13px;font-weight:700;margin:14px 0 0;color:#7a4f00;text-transform:uppercase;letter-spacing:1px}
.q .meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin-bottom:10px}
.q .meta div{background:#eef2fb;border-left:4px solid #f2b441;border-radius:6px;padding:8px 14px;font-weight:600;line-height:1.6}
.q table{width:100%;border-collapse:collapse}
.q th,.q td{border:1px solid #cbd3e3;padding:5px;text-align:center}
.q thead th{background:#14213d;color:#fff;border-color:#14213d;font-weight:600}
.q tbody tr.item:nth-child(even){background:#f7f9fd}
.q td.r{text-align:right}
.q td.design{width:200px}
.q td.design svg{width:190px;height:170px;display:block;margin:auto}
.q td[data-open] svg{cursor:pointer}
.q .total td{font-weight:700;font-size:14px;background:#f2b441;color:#14213d;border-color:#f2b441}
.q tr{break-inside:avoid}
.q ul{margin:6px 0;padding-left:20px;list-style:disc;line-height:1.6}
.q .foot{background:#14213d;color:#fff;text-align:center;padding:10px;margin-top:16px;border-radius:10px;border-top:5px solid #f2b441;line-height:1.6}
.q input[type=range]{width:180px;min-height:24px;accent-color:#14213d}
.q .hint{color:#46506a}
.q .scroll{overflow-x:auto}
.q .scroll:focus-visible,.q input:focus-visible{outline:3px solid #9a5b00;outline-offset:2px}
@media print{@page{size:A4;margin:8mm}.q{padding:0;font-size:9px}.q *{-webkit-print-color-adjust:exact;print-color-adjust:exact}.q input[type=range],.q .hint{display:none}.q .scroll{overflow:visible}.q th,.q td{padding:2px}.q td.design{width:130px}.q td.design svg{width:122px;height:85px}}
`;

// decorative window mark beside the company name
const LOGO = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="3" y="3" width="42" height="42" rx="8" fill="none" stroke="#f2b441" stroke-width="4"/><path d="M24 5V43M5 24H43" stroke="#fff" stroke-width="3"/></svg>`;

export function quoteBody(q: Quote): string {
  const p = priceQuote(q.items, q.gstPct);
  const rows = q.items.map((item, i) => {
    const d = getDesign(item.designId)!;
    const l = p.lines[i];
    const svg = renderDesign(d.spec, { width: l.widthFt, height: l.heightFt, colour: item.colour, glass: item.glass, uid: `q${i}`, label: d.name });
    const node = parseDesign(d.spec);
    const openable = canOpen(node);
    const slider = openable
      ? `<input type="range" min="0" max="100" value="${hasHinged(node) ? REST_OPEN * 100 : 0}" aria-label="Open ${esc(item.code)}"><div class="hint">Click the drawing or drag to open</div>`
      : "";
    return `<tr class="item"><td>${i + 1}</td><td>${esc(item.code)}</td><td>${+l.widthFt.toFixed(3)}</td><td>${+l.heightFt.toFixed(3)}</td><td>${l.area.toFixed(2)}</td><td>${item.qty}</td><td>${l.totalArea.toFixed(2)}</td><td>${money(item.rate)}</td><td class="r">${money(l.unitPrice)}</td><td class="r">${money(l.value)}</td><td class="design"${openable ? " data-open" : ""}>${svg}${slider}<div>${esc(d.name)}</div></td><td>${esc(item.profile)}<br>${GLASS_TYPES[item.glass].name}</td></tr>`;
  }).join("");
  const c = q.company;
  const date = new Date(q.date).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }).replaceAll("/", "-");
  const sumRow = (label: string, value: string, cls = "") =>
    `<tr class="${cls}"><td colspan="9"><b>${label}</b></td><td class="r">${value}</td><td colspan="2"></td></tr>`;
  return `<div class="q">
<div class="band"><div class="brand">${LOGO}<div><h1>${esc(c.name)}</h1><div class="tagline">${esc(c.tagline)}</div></div></div><div class="phones">${esc(c.phones)}</div></div>
<h2>UPVC Quotation</h2>
<div class="meta"><div>Party Name : ${esc(q.customer.name)}<br>Site : ${esc(q.customer.site)}${q.customer.phone ? `<br>Phone : ${esc(q.customer.phone)}` : ""}</div><div>Date: ${date}<br>Quote No: ${esc(q.number)}</div></div>
<div class="scroll" role="region" aria-label="Quotation items" tabindex="0"><table aria-label="Quotation items and totals">
<thead><tr><th scope="col">S.No</th><th scope="col">Code</th><th scope="col">Width (ft)</th><th scope="col">Height (ft)</th><th scope="col">Area sqft</th><th scope="col">Qty</th><th scope="col">Total sqft</th><th scope="col">Rate /sqft</th><th scope="col">Rate/Win (Rs)</th><th scope="col">Value (Rs)</th><th scope="col">Design</th><th scope="col">Profile</th></tr></thead>
<tbody>${rows}
<tr><td colspan="5"><b>Sub Total</b></td><td><b>${p.qty}</b></td><td><b>${p.totalArea.toFixed(2)}</b></td><td></td><td></td><td class="r"><b>${money(p.subTotal)}</b></td><td colspan="2"></td></tr>
${sumRow(`GST ${q.gstPct}%`, money(p.gst))}
${sumRow("Round Off", money(p.roundOff))}
${sumRow("Total Value", `Rs. ${money(p.total)}`, "total")}
<tr><td colspan="12"><b>Avg rate per sqft (incl. GST): ${money(p.avgRate)}</b></td></tr>
</tbody></table></div>
<h3>Note</h3><ul>${lines(q.notes)}</ul>
<h3>Terms of Sale</h3><ul>${lines(q.terms)}</ul>
<div class="foot">${esc(c.address)}<br>E-mail : ${esc(c.email)}<br>Distributor : ${esc(c.distributor)}</div>
</div>`;
}

export function standaloneHtml(q: Quote): string {
  const script = `(${bindOpening.toString()})(document,${sashTransform.toString()});`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quotation ${esc(q.number)} - ${esc(q.customer.name)}</title><style>body{margin:0;background:#fff}${QUOTE_CSS}</style></head><body><main>${quoteBody(q)}</main><script>${script}</script></body></html>`;
}
