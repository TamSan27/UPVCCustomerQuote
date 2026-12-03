"use client";
import { useId } from "react";
import { renderDesign, type RenderOptions } from "@/lib/render";

// The markup comes only from our own renderer and catalogue.
export default function DesignSvg({ spec, className = "", ...opts }: RenderOptions & { spec: string; className?: string }) {
  const uid = "s" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return <div className={`fit ${className}`} dangerouslySetInnerHTML={{ __html: renderDesign(spec, { ...opts, uid }) }} />;
}
