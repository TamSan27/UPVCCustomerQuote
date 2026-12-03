"use client";
import { useEffect, useRef, useState } from "react";
import { getDesign, type Design } from "@/lib/catalog";
import { canOpen, hasHinged, parseDesign } from "@/lib/design";
import { REST_OPEN } from "@/lib/opening";
import type { FrameColour, GlassType } from "@/lib/render";
import DesignSvg from "./DesignSvg";

const SCENES = {
  "House wall": "linear-gradient(#e8d9c2 0 82%, #8d7b68 82% 84%, #9bb587 84%)",
  "Room interior": "linear-gradient(#dfe7ea 0 78%, #b08a63 78% 80%, #c9a883 80%)",
  "Brick wall": "repeating-linear-gradient(0deg,transparent 0 22px,#e7d8cc 22px 25px), repeating-linear-gradient(90deg,#b4674b 0 56px,#a85c42 56px 112px)",
};

// single click and keyboard alternatives to dragging (WCAG 2.5.7)
const MOVES = [
  { key: "ArrowLeft", name: "left", icon: "\u2190", x: -4, y: 0 },
  { key: "ArrowUp", name: "up", icon: "\u2191", x: 0, y: -4 },
  { key: "ArrowDown", name: "down", icon: "\u2193", x: 0, y: 4 },
  { key: "ArrowRight", name: "right", icon: "\u2192", x: 4, y: 0 },
];

interface Props {
  design: Design;
  width: number;
  height: number;
  colour: FrameColour;
  glass: GlassType;
  onDropDesign: (d: Design) => void;
}

export default function PreviewStage({ design, width, height, colour, glass, onDropDesign }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const [pos, setPos] = useState({ x: 50, y: 48 }); // centre, % of stage
  const [scale, setScale] = useState(60); // % of stage
  const [scene, setScene] = useState<keyof typeof SCENES>("House wall");
  const [photo, setPhoto] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null); // null: not touched yet
  const [playing, setPlaying] = useState(false);
  const node = parseDesign(design.spec);
  const openable = canOpen(node);
  const shownOpen = open ?? (hasHinged(node) ? REST_OPEN : 0);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);
  useEffect(() => {
    if (!playing || !openable) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setOpen((1 - Math.cos(((now - start) / 2200) * Math.PI)) / 2);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, openable]);

  // The stage is 16:10, so a % of its height is 1.6x the same % of its width.
  const ratio = width / height || 1;
  const wPct = Math.min(scale, (scale * ratio) / 1.6);
  const hPct = (wPct / ratio) * 1.6;

  const pointer = (e: { clientX: number; clientY: number }) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  const move = (x: number, y: number) => setPos((p) => ({ x: clamp(p.x + x), y: clamp(p.y + y) }));

  return (
    <div className="card flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <b className="mr-auto text-brand">Sample view: {design.name}</b>
        <select className="field !w-auto" value={photo ? "photo" : scene} aria-label="Background"
          onChange={(e) => { setPhoto(null); setScene(e.target.value as keyof typeof SCENES); }}>
          {Object.keys(SCENES).map((s) => <option key={s}>{s}</option>)}
          {photo && <option value="photo">Your photo</option>}
        </select>
        <label className="btn focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-gold-ink">
          Upload site photo
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setPhoto(URL.createObjectURL(f));
          }} />
        </label>
      </div>
      <div
        ref={stage}
        className="relative aspect-[16/10] w-full touch-none overflow-hidden rounded-lg select-none"
        style={{ background: photo ? `url(${photo}) center / contain no-repeat #222` : SCENES[scene] }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const d = getDesign(e.dataTransfer.getData("text/design"));
          if (d) { onDropDesign(d); setPos(pointer(e)); }
        }}
      >
        <div
          className="absolute cursor-move drop-shadow-xl"
          role="group"
          tabIndex={0}
          aria-label="Design position. Use the arrow keys or the move buttons."
          onKeyDown={(e) => {
            const step = MOVES.find((m) => m.key === e.key);
            if (!step) return;
            e.preventDefault();
            move(step.x, step.y);
          }}
          style={{ left: `${pos.x - wPct / 2}%`, top: `${pos.y - hPct / 2}%`, width: `${wPct}%`, height: `${hPct}%` }}
          onPointerDown={(e) => {
            const p = pointer(e);
            drag.current = { dx: pos.x - p.x, dy: pos.y - p.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const p = pointer(e);
            setPos({ x: clamp(p.x + drag.current.dx), y: clamp(p.y + drag.current.dy) });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <DesignSvg spec={design.spec} width={width} height={height} colour={colour} glass={glass} open={open ?? undefined} label={design.name} className="h-full w-full" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">Size on picture
          <input type="range" min={15} max={95} value={scale} onChange={(e) => setScale(+e.target.value)} />
        </label>
        {openable && (
          <>
            <label className="flex items-center gap-2 font-medium text-brand">Open
              <input type="range" min={0} max={100} value={Math.round(shownOpen * 100)} onChange={(e) => { setPlaying(false); setOpen(+e.target.value / 100); }} />
            </label>
            <button className="btn" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
          </>
        )}
        <div role="group" aria-label="Move design" className="flex gap-1">
          {MOVES.map((m) => (
            <button key={m.key} type="button" className="btn min-w-9" aria-label={`Move ${m.name}`} onClick={() => move(m.x, m.y)}>{m.icon}</button>
          ))}
        </div>
        <span className="text-slate-600">Drag the design, or use the arrows, to place it.</span>
      </div>
    </div>
  );
}
