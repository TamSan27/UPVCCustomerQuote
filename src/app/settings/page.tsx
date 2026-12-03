"use client";
import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import type { Settings } from "@/lib/types";

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/settings").then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setS(data);
    }).catch((e) => setMessage(e.message));
  }, []);

  if (!s) return <p role="status">{message || "Loading..."}</p>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("Saving...");
    const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    setMessage(res.ok ? "Saved. New quotes will use these values." : (await res.json()).error);
  };

  return (
    <form onSubmit={save} className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="heading !text-lg">Rates and settings</h1>
      <div className="card grid gap-3 md:grid-cols-2">
        <h2 className="heading md:col-span-2">Rates per sqft (Rs) and GST</h2>
        <p className="text-sm text-gold-ink md:col-span-2">Starting rates are those in your Drawing Worksheet, before GST. Rates saved here take priority.</p>
        {Object.entries(CATEGORIES).flatMap(([category, subtypes]) =>
          subtypes.map((t) => (
            <label key={t} className="label">{category}: {t}
              <input className="field" type="number" min="0" step="any" required value={s.rates[t]}
                onChange={(e) => setS({ ...s, rates: { ...s.rates, [t]: Number(e.target.value) } })} />
            </label>
          )),
        )}
        <label className="label">GST %
          <input className="field" type="number" min="0" max="100" step="any" required value={s.gstPct} onChange={(e) => setS({ ...s, gstPct: Number(e.target.value) })} />
        </label>
      </div>
      <div className="card flex flex-col gap-3">
        <h2 className="heading">Company details on the quotation</h2>
        {(Object.keys(s.company) as (keyof Settings["company"])[]).map((k) => (
          <label key={k} className="label capitalize">{k}
            <input className="field" value={s.company[k]} onChange={(e) => setS({ ...s, company: { ...s.company, [k]: e.target.value } })} />
          </label>
        ))}
        <label className="label">Notes (one per line)<textarea className="field" rows={4} value={s.notes} onChange={(e) => setS({ ...s, notes: e.target.value })} /></label>
        <label className="label">Terms of sale (one per line)<textarea className="field" rows={7} value={s.terms} onChange={(e) => setS({ ...s, terms: e.target.value })} /></label>
      </div>
      <div className="flex items-center gap-3">
        <button className="btn btn-primary" type="submit">Save settings</button>
        <span role="status" className="text-sm">{message}</span>
      </div>
    </form>
  );
}
