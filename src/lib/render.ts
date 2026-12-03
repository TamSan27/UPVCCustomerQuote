import { parseDesign, type Leaf, type Node, type Sash } from "./design";
import { REST_OPEN, sashTransform } from "./opening";

export const FRAME_COLOURS = {
  white: { name: "White", light: "#ffffff", dark: "#dfe3e6", line: "#2b3036" },
  grey: { name: "Anthracite grey", light: "#8b939b", dark: "#565d65", line: "#1c2025" },
  wood: { name: "Wood grain", light: "#b98252", dark: "#7c4f2c", line: "#3d2512" },
} as const;
export const GLASS_TYPES = {
  clear: { name: "4MM Clear Glass", centre: "#f2fbff", edge: "#a8cfe0" },
  pinhead: { name: "4MM Pinhead Glass", centre: "#ffffff", edge: "#a9b0b6" },
  tinted: { name: "5MM Tinted Glass", centre: "#bcd6cf", edge: "#4f776f" },
  frosted: { name: "4MM Frosted Glass", centre: "#f4f6f7", edge: "#ccd3d8" },
} as const;
export type FrameColour = keyof typeof FRAME_COLOURS;
export type GlassType = keyof typeof GLASS_TYPES;

export interface RenderOptions {
  width?: number; // any unit, only the ratio matters
  height?: number;
  colour?: FrameColour;
  glass?: GlassType;
  open?: number; // 0..1; when left out, sliding sashes are shut and hinged ones stand slightly open
  uid?: string; // keeps gradient ids unique on a page
  label?: string;
}

type Box = { x: number; y: number; w: number; h: number };
type Pt = [number, number];

const n = (v: number) => Math.round(v * 10) / 10;
const inset = (b: Box, d: number): Box => ({ x: b.x + d, y: b.y + d, w: Math.max(b.w - 2 * d, 1), h: Math.max(b.h - 2 * d, 1) });
const corners = (b: Box): Pt[] => [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
const poly = (pts: Pt[], fill: string, extra = "") =>
  `<polygon points="${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" ")}" fill="${fill}" ${extra}/>`;
const rect = (b: Box, fill: string, extra = "") =>
  `<rect x="${n(b.x)}" y="${n(b.y)}" width="${n(b.w)}" height="${n(b.h)}" fill="${fill}" ${extra}/>`;
const line = (a: Pt, b: Pt, extra = "") =>
  `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" ${extra}/>`;
const mitres = (a: Pt[], b: Pt[]) => a.map((p, i) => line(p, b[i])).join("");
const lerp = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

export function renderDesign(spec: string, opts: RenderOptions = {}): string {
  const { width = 4, height = 4, colour = "white", glass = "pinhead", open, uid = "d", label = "" } = opts;
  const ratio = Math.min(5, Math.max(0.25, width / height || 1));
  const W = ratio >= 1 ? 1000 : n(1000 * ratio);
  const H = ratio >= 1 ? n(1000 / ratio) : 1000;
  const col = FRAME_COLOURS[colour] ?? FRAME_COLOURS.white;
  const gl = GLASS_TYPES[glass] ?? GLASS_TYPES.pinhead;
  const t = Math.max(8, Math.min(W, H) * 0.045); // profile thickness
  const frame = `url(#${uid}f)`;
  const pane = `url(#${uid}g)`;
  const defs =
    `<defs><linearGradient id="${uid}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col.light}"/><stop offset="1" stop-color="${col.dark}"/></linearGradient>` +
    `<radialGradient id="${uid}g" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${gl.centre}"/><stop offset="1" stop-color="${gl.edge}"/></radialGradient>` +
    `<linearGradient id="${uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc6ee"/><stop offset=".65" stop-color="#e3f3fd"/><stop offset="1" stop-color="#9cc48a"/></linearGradient>` +
    `<pattern id="${uid}m" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#d5d9dc" fill-opacity=".55"/><path d="M0 0H22M0 0V22" stroke="#33383d" stroke-width="5"/></pattern></defs>`;

  // glass with two reflection streaks
  const glazing = (b: Box) =>
    rect(b, pane) +
    poly([[b.x + b.w * 0.12, b.y + b.h], [b.x + b.w * 0.42, b.y], [b.x + b.w * 0.52, b.y], [b.x + b.w * 0.22, b.y + b.h]], "#fff", 'opacity=".22" stroke="none"');

  const profile = (b: Box, d: number) => rect(b, frame) + mitres(corners(b), corners(inset(b, d)));
  const fixed = (b: Box) => profile(b, t * 0.55) + glazing(inset(b, t * 0.55));

  const handle = (x: number, y: number, dx: number) =>
    `<path d="M${n(x)} ${n(y)}h${n(dx)}" fill="none" stroke="#15181b" stroke-width="${n(t * 0.28)}" stroke-linecap="round"/>` +
    rect({ x: x - t * 0.14, y: y - t * 0.3, w: t * 0.28, h: t * 0.6 }, "#15181b");

  // q = [top left, top right, bottom right, bottom left], may be in perspective
  const louvres = (b: Box, q: Pt[] = corners(b)) => {
    const [tl, tr, br, bl] = q;
    const rows = Math.max(3, Math.min(14, Math.round(b.h / (t * 1.5))));
    let out = poly(q, "#cdd2d6");
    for (let r = 0; r < rows; r++) {
      const a = r / rows, c = (r + 0.78) / rows;
      out += poly([lerp(tl, bl, a), lerp(tr, br, a), lerp(tr, br, c), lerp(tl, bl, c)], frame);
    }
    return out;
  };

  const fan = (b: Box) => {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = Math.min(b.w, b.h) * 0.4;
    let out = profile(b, t * 0.4) + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#eef1f3"/>`;
    for (let k = 0; k < 6; k++)
      out += `<ellipse cx="${n(cx)}" cy="${n(cy - r * 0.52)}" rx="${n(r * 0.24)}" ry="${n(r * 0.42)}" fill="#70777e" transform="rotate(${k * 60} ${n(cx)} ${n(cy)})"/>`;
    return out + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.17)}" fill="#15181b"/>`;
  };

  // A part that can move, with what the opening control needs to move it.
  const moving = (hinge: "S" | "L" | "R" | "T", at: number, max: number, rest: number, body: string) =>
    `<g class="sash" data-hinge="${hinge}" data-at="${n(at)}" data-max="${max}" transform="${sashTransform(hinge, n(at), max, open ?? rest)}">${body}</g>`;
  const shrink = (q: Pt[], d: number): Pt[] => {
    const sign: Pt[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    return q.map((p, i) => [p[0] + sign[i][0] * d, p[1] + sign[i][1] * d]);
  };
  // outer frame with the view seen through it once the sash has swung away
  const opening = (b: Box) => profile(b, t * 0.4) + rect(inset(b, t * 0.4), `url(#${uid}s)`);
  const swing = (b: Box, hinge: "L" | "R" | "T", max: number, body: string) => {
    const o = inset(b, t * 0.4);
    return opening(b) + moving(hinge, hinge === "L" ? o.x : hinge === "R" ? o.x + o.w : o.y, max, REST_OPEN, body);
  };

  const casement = (b: Box, hinge: "L" | "R" | "T", louvred = false) => {
    const q = corners(inset(b, t * 0.4));
    const inner = shrink(q, Math.min(t * 0.8, b.w * 0.14, b.h * 0.14));
    let out = poly(q, frame) + mitres(q, inner);
    out += louvred ? louvres(inset(b, t * 1.5), inner) : poly(inner, pane);
    if (hinge === "L") out += handle(q[1][0] - t * 0.4, (q[1][1] + q[2][1]) / 2, -t * 1.1);
    else if (hinge === "R") out += handle(q[0][0] + t * 0.4, (q[0][1] + q[3][1]) / 2, t * 1.1);
    else {
      const x = (q[2][0] + q[3][0]) / 2, y = q[2][1] - t * 0.4;
      out += `<path d="M${n(x)} ${n(y)}v${n(-t * 1.1)}" stroke="#15181b" stroke-width="${n(t * 0.28)}" stroke-linecap="round"/>`;
    }
    return swing(b, hinge, 65, out);
  };

  const door = (b: Box, hinge: "L" | "R", style: "half" | "glass" | "panel" | "tiers" | "louvre") => {
    const q = corners(inset(b, t * 0.4));
    const inner = shrink(q, Math.min(t * 0.9, b.w * 0.15));
    const [tl, tr, br, bl] = inner;
    let out = poly(q, frame) + mitres(q, inner);
    if (style === "glass") out += poly(inner, pane);
    else if (style === "panel") out += poly(inner, frame);
    else if (style === "tiers") {
      out += poly(inner, frame);
      for (const f of [0.33, 0.39, 0.64, 0.7]) out += line(lerp(tl, bl, f), lerp(tr, br, f));
    }
    else {
      const a = lerp(tl, bl, 0.64), c = lerp(tr, br, 0.64), e = lerp(tl, bl, 0.7), f = lerp(tr, br, 0.7);
      const upper: Pt[] = [tl, tr, c, a];
      out += style === "louvre" ? louvres({ x: tl[0], y: tl[1], w: tr[0] - tl[0], h: a[1] - tl[1] }, upper) : poly(upper, pane);
      out += poly([a, c, f, e], frame) + poly([e, f, br, bl], frame);
    }
    const x = hinge === "L" ? q[0][0] : q[1][0];
    for (const f of [0.14, 0.48, 0.82])
      out += rect({ x: x - t * 0.35, y: q[0][1] + b.h * f, w: t * 0.7, h: Math.min(t * 1.5, b.h * 0.08) }, "#c3c8cd", 'rx="3"');
    const free = hinge === "L" ? q[1][0] - t * 0.45 : q[0][0] + t * 0.45;
    return swing(b, hinge, 80, out + handle(free, b.y + b.h * 0.52, hinge === "L" ? -t * 1.2 : t * 1.2));
  };

  const leaf = (kind: Leaf, b: Box): string => {
    switch (kind) {
      case "F": return fixed(b);
      case "CL": return casement(b, "L");
      case "CR": return casement(b, "R");
      case "TH": return casement(b, "T");
      case "LL": return casement(b, "L", true);
      case "LR": return casement(b, "R", true);
      case "L": return profile(b, t * 0.4) + louvres(inset(b, t * 0.5));
      case "X": return fan(b);
      case "P": return profile(b, t * 0.55) + rect(inset(b, t * 0.55), frame);
      case "HP": {
        const top = { ...b, h: b.h * 0.64 };
        return fixed(top) + leaf("P", { ...b, y: b.y + top.h, h: b.h - top.h });
      }
      case "MS": return profile(b, t * 0.55) + rect(inset(b, t * 0.55), `url(#${uid}m)`);
      case "E": return rect(b, "#fff", 'stroke="none"');
      case "DL": return door(b, "L", "half");
      case "DR": return door(b, "R", "half");
      case "GL": return door(b, "L", "glass");
      case "GR": return door(b, "R", "glass");
      case "PL": return door(b, "L", "panel");
      case "PR": return door(b, "R", "panel");
      case "T3": return door(b, "L", "tiers");
      case "VL": return door(b, "L", "louvre");
      case "VR": return door(b, "R", "louvre");
      default: return "";
    }
  };

  const arrow = (cx: number, cy: number, len: number, left: boolean, right: boolean) => {
    const h = len * 0.2;
    let d = `M${n(cx - len / 2)} ${n(cy)}h${n(len)}`;
    if (left) d += `M${n(cx - len / 2 + h)} ${n(cy - h)}l${n(-h)} ${n(h)}l${n(h)} ${n(h)}`;
    if (right) d += `M${n(cx + len / 2 - h)} ${n(cy - h)}l${n(h)} ${n(h)}l${n(-h)} ${n(h)}`;
    return `<path d="${d}" fill="none" stroke="#25292e" stroke-width="${n(t * 0.32)}"/>`;
  };

  const sliding = (sashes: Sash[], b: Box): string => {
    const track = inset(b, t * 0.5);
    const count = sashes.length;
    const lap = t * 0.5;
    const sw = (track.w + lap * (count - 1)) / count;
    const step = sw - lap;
    // Which sashes the "open" control moves, and how far.
    const moves = new Map<number, number>();
    if (count === 2) moves.set(sashes[0] === "=" ? 1 : 0, sashes[0] === "=" ? -step : step);
    else if (count === 3) {
      if (sashes[0] !== "=") moves.set(0, step);
      if (sashes[2] !== "=") moves.set(2, -step);
    } else if (count >= 4 && sashes[1] === "m") {
      moves.set(0, step);
      moves.set(count - 1, -step);
    } else if (count >= 4) {
      moves.set(1, -step);
      moves.set(count - 2, step);
    }

    const draw = (s: Sash, i: number) => {
      const box = { x: track.x + i * step, y: track.y, w: sw, h: track.h };
      const g = inset(box, t * 0.8);
      const dx = moves.get(i);
      let out = profile(box, t * 0.8) + (s === "m" ? rect(g, `url(#${uid}m)`) : glazing(g));
      if (s !== "=") {
        // Arrows show the way a sash can really travel: end sashes slide inwards.
        const both = s === "m" || s === "<>" || count === 1;
        out += arrow(g.x + g.w / 2, g.y + g.h / 2, Math.min(g.w * 0.5, t * 3.4), both || i > (count - 1) / 2, both || i < (count - 1) / 2);
        const hx = i < count / 2 ? box.x + t * 0.25 : box.x + box.w - t * 0.55;
        out += rect({ x: hx, y: box.y + box.h * 0.4, w: t * 0.3, h: box.h * 0.2 }, "#15181b", 'rx="2"');
      }
      return dx === undefined ? out : moving("S", dx, 0, 0, out);
    };
    // moving sashes are painted last so they pass in front
    const order = sashes.map((_, i) => i).sort((a, c) => Number(moves.has(a)) - Number(moves.has(c)));
    return profile(b, t * 0.5) + rect(track, `url(#${uid}s)`) + order.map((i) => draw(sashes[i], i)).join("");
  };

  const walk = (node: Node, b: Box): string => {
    if (node.type === "leaf") return leaf(node.kind, b);
    if (node.type === "slide") return sliding(node.sashes, b);
    if (node.type === "arch") {
      const ah = b.h * 0.28;
      const shape = (d: number) =>
        `M${n(b.x + d)} ${n(b.y + ah - d)}V${n(b.y + ah * 0.55 + d)}Q${n(b.x + b.w / 2)} ${n(b.y - ah * 0.55 + d * 2)} ${n(b.x + b.w - d)} ${n(b.y + ah * 0.55 + d)}V${n(b.y + ah - d)}Z`;
      return `<path d="${shape(0)}" fill="${frame}"/><path d="${shape(t * 0.6)}" fill="${pane}"/>` + walk(node.child, { ...b, y: b.y + ah, h: b.h - ah });
    }
    const rows = node.dir === "R";
    const total = node.children.reduce((s, c) => s + c.weight, 0);
    let pos = rows ? b.y : b.x;
    return node.children.map((c) => {
      const size = ((rows ? b.h : b.w) * c.weight) / total;
      const cell = rows ? { ...b, y: pos, h: size } : { ...b, x: pos, w: size };
      pos += size;
      return walk(c.node, cell);
    }).join("");
  };

  const root = parseDesign(spec);
  const full: Box = { x: 2, y: 2, w: W - 4, h: H - 4 };
  let body: string;
  if (root.type === "leaf" && (root.kind === "T1" || root.kind === "T2" || root.kind === "TZ")) {
    const outer: Pt[] = root.kind === "TZ" ? [[2, 2], [W - 2, H * 0.65], [W - 2, H - 2], [2, H - 2]] : root.kind === "T1" ? [[2, 2], [W - 2, H - 2], [2, H - 2]] : [[W / 2, 2], [W - 2, H - 2], [2, H - 2]];
    const cx = outer.reduce((sum, p) => sum + p[0], 0) / outer.length, cy = outer.reduce((sum, p) => sum + p[1], 0) / outer.length;
    const inner = outer.map(([x, y]): Pt => [cx + (x - cx) * 0.86, cy + (y - cy) * 0.86]);
    body = poly(outer, frame) + poly(inner, pane) + mitres(outer, inner);
    if (root.kind === "T2") body += line(outer[0], [W / 2, H - 2], `stroke-width="${n(t * 0.5)}"`);
  } else if (root.type === "arch") {
    body = walk(root, full);
  } else {
    body = profile(full, t * 0.6) + walk(root, inset(full, t * 0.6));
  }
  const safe = label.replace(/[&<>"]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${safe ? `role="img" aria-label="${safe}"` : `aria-hidden="true"`} preserveAspectRatio="xMidYMid meet">${defs}<g stroke="${col.line}" stroke-width="3.5" stroke-linejoin="round">${body}</g></svg>`;
}
