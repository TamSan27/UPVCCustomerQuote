// Tiny layout language describing a window / door / partition.
//   R(a,b)  rows, top to bottom        C(a,b)  columns, left to right
//   2*CL    weight (this cell is twice as big)
//   S(>,m)  sliding sashes: > < <> slide, = fixed glass, m mesh
//   A(x)    arched fixed light above x
//   F fixed | CL CR casement (hinge side) | TH top hung | L louvre | LL LR louvred shutter
//   X exhaust fan | P solid panel | HP glass over panel | MS mesh | E open space
//   DL DR half-glazed door | GL GR full-glass door | PL PR panel door | T3 three-section door | T1 T2 triangles | TZ sloped top
//   VL VR louvred door
export type Leaf =
  | "F" | "CL" | "CR" | "TH" | "L" | "LL" | "LR" | "X" | "P" | "HP" | "MS" | "E"
  | "DL" | "DR" | "GL" | "GR" | "PL" | "PR" | "T3" | "T1" | "T2" | "TZ" | "VL" | "VR";
export type Sash = ">" | "<" | "<>" | "=" | "m";
export type Node =
  | { type: "leaf"; kind: Leaf }
  | { type: "split"; dir: "R" | "C"; children: { weight: number; node: Node }[] }
  | { type: "slide"; sashes: Sash[] }
  | { type: "arch"; child: Node };

const LEAVES = new Set("F CL CR TH L LL LR X P HP MS E DL DR GL GR PL PR T3 T1 T2 TZ VL VR".split(" "));

export function parseDesign(spec: string): Node {
  const src = spec.replace(/\s+/g, "");
  let i = 0;
  const fail = (): never => { throw new Error(`Bad design "${spec}" at ${i}`); };
  const eat = (re: RegExp) => {
    const m = re.exec(src.slice(i));
    if (m) i += m[0].length;
    return m?.[0];
  };
  const expect = (c: string) => { if (src[i++] !== c) fail(); };
  const list = <T,>(item: () => T): T[] => {
    expect("(");
    const out = [item()];
    while (src[i] === ",") { i++; out.push(item()); }
    expect(")");
    return out;
  };
  const node = (): Node => {
    const name = eat(/^[A-Z][A-Z0-9]*/) ?? fail();
    if (src[i] === "(") {
      if (name === "R" || name === "C") {
        return {
          type: "split", dir: name,
          children: list(() => {
            const w = eat(/^[\d.]+\*/);
            return { weight: w ? parseFloat(w) : 1, node: node() };
          }),
        };
      }
      if (name === "S") return { type: "slide", sashes: list(() => (eat(/^(<>|>|<|=|m)/) ?? fail()) as Sash) };
      if (name === "A") return { type: "arch", child: list(node)[0] };
      fail();
    }
    return LEAVES.has(name) ? { type: "leaf", kind: name as Leaf } : fail();
  };
  const root = node();
  if (i !== src.length) fail();
  return root;
}

const HINGED = new Set<Leaf>(["CL", "CR", "TH", "LL", "LR", "DL", "DR", "GL", "GR", "PL", "PR", "T3", "VL", "VR"]);

// True when something in the design can be slid or swung open.
export function canOpen(n: Node): boolean {
  if (n.type === "slide") return n.sashes.some((s) => s !== "=");
  if (n.type === "arch") return canOpen(n.child);
  if (n.type === "leaf") return HINGED.has(n.kind);
  return n.children.some((c) => canOpen(c.node));
}

export const hasHinged = (n: Node): boolean =>
  n.type === "leaf" ? HINGED.has(n.kind) : n.type === "arch" ? hasHinged(n.child) : n.type === "split" && n.children.some((c) => hasHinged(c.node));
