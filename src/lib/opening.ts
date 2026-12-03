// Moving parts of a drawing. Both functions are also copied as text into the downloadable HTML,
// so they must stay self-contained: no imports and no references to anything outside themselves.

export const REST_OPEN = 0.25; // how far hinged sashes stand open in a still picture

// SVG transform of one moving part, f = 0 (closed) to 1 (fully open).
// hinge "S" slides by "at"; "L" / "R" swing about the vertical line x = at; "T" about the horizontal line y = at.
export function sashTransform(hinge: string, at: number, max: number, f: number): string {
  if (hinge === "S") return "translate(" + at * f + " 0)";
  const angle = (max * f * Math.PI) / 180;
  const c = Math.cos(angle);
  const k = Math.sin(angle) * 0.22;
  if (hinge === "T") return "matrix(1 0 " + k + " " + c + " " + -at * k + " " + at * (1 - c) + ")";
  const lean = hinge === "L" ? k : -k;
  return "matrix(" + c + " " + lean + " 0 1 " + at * (1 - c) + " " + -at * lean + ")";
}

// Wires up every [data-open] cell below root: the range moves the parts, a click on the drawing opens or closes it.
export function bindOpening(root: Document | HTMLElement, transform: typeof sashTransform): () => void {
  const apply = (cell: Element, f: number) => {
    cell.querySelectorAll(".sash").forEach((g) => {
      const d = (name: string) => g.getAttribute("data-" + name) || "";
      g.setAttribute("transform", transform(d("hinge"), Number(d("at")), Number(d("max")), f));
    });
  };
  const timers = new Map<Element, number>();
  const onInput = (e: Event) => {
    const input = e.target as HTMLInputElement;
    const cell = input.closest("[data-open]");
    if (!cell || input.type !== "range") return;
    cancelAnimationFrame(timers.get(cell) || 0);
    apply(cell, Number(input.value) / 100);
  };
  const onClick = (e: Event) => {
    const target = e.target as Element;
    const cell = target.closest("[data-open]");
    const input = cell && cell.querySelector<HTMLInputElement>("input[type=range]");
    if (!cell || !input || !target.closest("svg")) return;
    cancelAnimationFrame(timers.get(cell) || 0);
    const from = Number(input.value);
    const to = from > 60 ? 0 : 100;
    let start = 0;
    const step = (now: number) => {
      start = start || now;
      const p = Math.min(1, (now - start) / 1200);
      input.value = String(from + (to - from) * p);
      apply(cell, Number(input.value) / 100);
      if (p < 1) timers.set(cell, requestAnimationFrame(step));
    };
    timers.set(cell, requestAnimationFrame(step));
  };
  root.addEventListener("input", onInput);
  root.addEventListener("click", onClick);
  return () => {
    root.removeEventListener("input", onInput);
    root.removeEventListener("click", onClick);
    timers.forEach((t) => cancelAnimationFrame(t));
  };
}
