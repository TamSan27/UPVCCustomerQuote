// One template for both the on-screen / PDF quotation and the downloadable HTML file.
import { getDesign } from "./catalog";
import { hasSliding, parseDesign } from "./design";
import { money, priceQuote } from "./pricing";
import { GLASS_TYPES, renderDesign } from "./render";
import type { Quote } from "./types";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<li>${esc(l)}</li>`).join("");

export const QUOTE_CSS = `
.q{font-family:Georgia,'Times New Roman',serif;color:#111;background:#fff;padding:18px;font-size:12px}
.q .band{background:#0a8a12;color:#fff;text-align:center;padding:10px;border:3px solid #000}
.q .band h1{margin:0;font-size:26px;letter-spacing:1px}
.q h2{text-align:center;margin:10px 0;font-size:20px;font-weight:bold}
.q h3{font-weight:bold;margin:12px 0 0}
.q .meta{display:flex;justify-content:space-between;font-weight:bold;margin-bottom:6px;gap:16px}
.q table{width:100%;border-collapse:collapse}
.q th,.q td{border:1px solid #000;padding:4px;text-align:center}
.q th{color:#1f3f6e}
.q td.r{text-align:right}
.q td.design{width:200px}
.q td.design svg{width:190px;height:125px;display:block;margin:auto}
.q .total td{font-weight:bold;color:#b00000}
.q tr{break-inside:avoid}
.q ul{margin:6px 0;padding-left:20px;list-style:disc}
.q .foot{background:#0a8a12;color:#fff;text-align:center;padding:8px;margin-top:14px;border-radius:6px}
.q input[type=range]{width:180px}
.q .scroll{overflow-x:auto}
@media print{@page{size:A4;margin:8mm}.q{padding:0;font-size:9px}.q *{-webkit-print-color-adjust:exact;print-color-adjust:exact}.q input[type=range],.q .hint{display:none}.q .scroll{overflow:visible}.q th,.q td{padding:2px}.q td.design{width:130px}.q td.design svg{width:122px;height:85px}}
`;

export function quoteBody(q: Quote): string {
  const p = priceQuote(q.items, q.gstPct);
  const rows = q.items.map((item, i) => {
    const d = getDesign(item.designId)!;
    const l = p.lines[i];
    const svg = renderDesign(d.spec, { width: l.widthFt, height: l.heightFt, colour: item.colour, glass: item.glass, uid: `q${i}`, label: d.name });
    const slider = hasSliding(parseDesign(d.spec))
      ? `<input type="range" min="0" max="100" value="0" data-slide aria-label="Slide window ${esc(item.code)}"><div class="hint">Drag to slide open</div>`
      : "";
    return `<tr><td>${i + 1}</td><td>${esc(item.code)}</td><td>${+l.widthFt.toFixed(3)}</td><td>${+l.heightFt.toFixed(3)}</td><td>${l.area.toFixed(2)}</td><td>${item.qty}</td><td>${l.totalArea.toFixed(2)}</td><td>${money(item.rate)}</td><td class="r">${money(l.unitPrice)}</td><td class="r">${money(l.value)}</td><td class="design">${svg}${slider}<div>${esc(d.name)}</div></td><td>${esc(item.profile)}<br>${GLASS_TYPES[item.glass].name}</td></tr>`;
  }).join("");
  const c = q.company;
  const date = new Date(q.date).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }).replaceAll("/", "-");
  const sumRow = (label: string, value: string, cls = "") =>
    `<tr class="${cls}"><td colspan="9"><b>${label}</b></td><td class="r">${value}</td><td colspan="2"></td></tr>`;
  return `<div class="q">
<div class="band"><div>${esc(c.phones)}</div><h1>${esc(c.name)}</h1><div>${esc(c.tagline)}</div></div>
<h2>UPVC Quotation</h2>
<div class="meta"><div>Party Name : ${esc(q.customer.name)}<br>Site : ${esc(q.customer.site)}${q.customer.phone ? `<br>Phone : ${esc(q.customer.phone)}` : ""}</div><div>Date: ${date}<br>Quote No: ${esc(q.number)}</div></div>
<div class="scroll"><table>
<thead><tr><th>S.No</th><th>Code</th><th>Width (ft)</th><th>Height (ft)</th><th>Area sqft</th><th>Qty</th><th>Total sqft</th><th>Rate /sqft</th><th>Rate/Win (Rs)</th><th>Value (Rs)</th><th>Design</th><th>Profile</th></tr></thead>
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

// Moves the sliding sashes in the same table cell as the range control.
export function slideCell(input: HTMLInputElement) {
  const open = Number(input.value) / 100;
  input.closest("td")?.querySelectorAll<SVGGElement>(".sash").forEach((g) => {
    g.setAttribute("transform", `translate(${Number(g.dataset.dx) * open} 0)`);
  });
}

export function standaloneHtml(q: Quote): string {
  const script = `document.addEventListener("input",function(e){var i=e.target;if(!i.matches("[data-slide]"))return;i.closest("td").querySelectorAll(".sash").forEach(function(g){g.setAttribute("transform","translate("+(g.getAttribute("data-dx")*i.value/100)+" 0)")})});`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quotation ${esc(q.number)} - ${esc(q.customer.name)}</title><style>body{margin:0;background:#fff}${QUOTE_CSS}</style></head><body>${quoteBody(q)}<script>${script}</script></body></html>`;
}
