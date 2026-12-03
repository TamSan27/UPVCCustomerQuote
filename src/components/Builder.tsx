"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORIES, DESIGNS, getDesign, searchDesigns, type Category, type Design } from "@/lib/catalog";
import { fromFeet, money, priceLine, priceQuote, toFeet, type Unit } from "@/lib/pricing";
import { FRAME_COLOURS, GLASS_TYPES, type FrameColour, type GlassType } from "@/lib/render";
import { cleanName, cleanPhone, DEFAULT_SETTINGS, type Quote, type QuoteInput, type QuoteItem, type Settings } from "@/lib/types";
import DesignSvg from "./DesignSvg";
import PreviewStage from "./PreviewStage";

const DRAFT_KEY = "upvc-draft";
const emptyCustomer = { name: "", site: "", phone: "" };
const first = DESIGNS[0];

export default function Builder() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>(first.category);
  const [subtype, setSubtype] = useState<string>(first.subtype);
  const [design, setDesign] = useState<Design>(first);
  const [form, setForm] = useState({
    code: "", width: String(first.width), height: String(first.height), unit: "ft" as Unit, qty: "1",
    rate: String(DEFAULT_SETTINGS.rates[first.subtype]), profile: "60CF",
    colour: "white" as FrameColour, glass: "pinhead" as GlassType,
  });
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [customer, setCustomer] = useState(emptyCustomer);
  const [editing, setEditing] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(""); // read out by screen readers

  // Load rates, then either the quote being revised (?from=id) or the unsaved draft.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setSettings(data);
        setForm((f) => ({ ...f, rate: String(data.rates[first.subtype]) }));
      } catch (e) {
        setError(`Could not load rates: ${(e as Error).message}`);
      }
      try {
        const from = new URLSearchParams(window.location.search).get("from");
        let draft: Partial<QuoteInput> | null = null;
        if (from) {
          const res = await fetch(`/api/quotes/${encodeURIComponent(from)}`);
          if (res.ok) draft = (await res.json()) as Quote;
        } else {
          draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
        }
        if (draft) {
          setItems((draft.items ?? []).filter((i) => getDesign(i.designId)));
          const saved = { ...emptyCustomer, ...draft.customer };
          setCustomer({ ...saved, name: cleanName(saved.name), phone: cleanPhone(saved.phone) });
        }
      } catch {
        // a broken draft is ignored
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(DRAFT_KEY, JSON.stringify({ items, customer }));
  }, [items, customer, loaded]);

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const choose = (d: Design) => {
    setDesign(d);
    setCategory(d.category);
    setSubtype(d.subtype);
    setForm((f) => ({
      ...f,
      width: String(fromFeet(d.width, f.unit)),
      height: String(fromFeet(d.height, f.unit)),
      rate: String(settings.rates[d.subtype] ?? 0),
    }));
  };

  const shown = query.trim() ? searchDesigns(query) : DESIGNS.filter((d) => d.category === category && d.subtype === subtype);

  const num = { width: Number(form.width), height: Number(form.height), qty: Number(form.qty), rate: Number(form.rate) };
  const valid = num.width > 0 && num.height > 0 && Number.isInteger(num.qty) && num.qty > 0 && num.rate >= 0 && form.rate !== "";
  const line = valid ? priceLine({ ...num, unit: form.unit }) : null;
  const totals = priceQuote(items, settings.gstPct);

  const addItem = () => {
    const item: QuoteItem = {
      designId: design.id,
      code: form.code.trim() || `${design.category[0]}${(editing ?? items.length) + 1}`,
      ...num, unit: form.unit, profile: form.profile, colour: form.colour, glass: form.glass,
    };
    setItems((list) => (editing === null ? [...list, item] : list.map((x, i) => (i === editing ? item : x))));
    setNotice(`${item.code} ${editing === null ? "added to" : "updated in"} the quotation`);
    setEditing(null);
    set({ code: "" });
  };

  const editItem = (i: number) => {
    const item = items[i];
    const d = getDesign(item.designId)!;
    setDesign(d);
    setCategory(d.category);
    setSubtype(d.subtype);
    setQuery("");
    setForm({
      code: item.code, width: String(item.width), height: String(item.height), unit: item.unit, qty: String(item.qty),
      rate: String(item.rate), profile: item.profile, colour: item.colour, glass: item.glass,
    });
    setEditing(i);
  };

  const removeItem = (i: number) => {
    setNotice(`${items[i].code} removed from the quotation`);
    setItems((list) => list.filter((_, j) => j !== i));
    setEditing(null);
  };

  const phoneOk = customer.phone === "" || customer.phone.length === 10;
  const canSave = items.length > 0 && !!customer.name.trim() && phoneOk;

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/quotes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customer, items }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.removeItem(DRAFT_KEY);
      router.push(`/quotes/${data.id}`);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  };

  const changeUnit = (unit: Unit) => {
    const convert = (v: string) => (v ? String(fromFeet(toFeet(Number(v), form.unit), unit)) : "");
    set({ unit, width: convert(form.width), height: convert(form.height) });
  };

  const size = line ? { w: line.widthFt, h: line.heightFt } : { w: design.width, h: design.height };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[320px_minmax(0,1fr)_320px]">
      <h1 className="sr-only">New quotation</h1>
      <p role="status" className="sr-only">{notice}</p>
      {/* 1. Pick a design */}
      <section aria-labelledby="designs-heading" className="card flex max-h-[calc(100vh-90px)] min-h-[420px] flex-col gap-3">
        <h2 id="designs-heading" className="heading">1. Choose a design</h2>
        <input className="field" type="search" aria-label="Search designs" placeholder="Search e.g. sliding mesh, door, louvre" value={query} onChange={(e) => setQuery(e.target.value)} />
        {!query.trim() && (
          <>
            <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
              {(Object.keys(CATEGORIES) as Category[]).map((c) => (
                <button key={c} aria-pressed={c === category} className={`chip ${c === category ? "chip-on" : ""}`}
                  onClick={() => choose(DESIGNS.find((d) => d.category === c)!)}>{c}</button>
              ))}
            </div>
            <label className="label">{category} type
              <select className="field" value={subtype} onChange={(e) => choose(DESIGNS.find((d) => d.category === category && d.subtype === e.target.value)!)}>
                {CATEGORIES[category].map((s) => <option key={s} value={s}>{s} (Rs {settings.rates[s]}/sqft)</option>)}
              </select>
            </label>
          </>
        )}
        <div role="status" className="text-xs text-slate-600">{shown.length} design(s). Click one, or drag it onto the sample view.</div>
        <div className="grid grid-cols-2 content-start gap-2 overflow-y-auto p-0.5">
          {shown.map((d) => (
            <button key={d.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/design", d.id)} onClick={() => choose(d)}
              aria-pressed={d.id === design.id}
              className={`cursor-pointer rounded-lg border p-2 text-xs hover:border-brand ${d.id === design.id ? "border-brand bg-brand-soft ring-2 ring-brand" : "border-slate-300"}`}>
              <DesignSvg spec={d.spec} width={d.width} height={d.height} className="pointer-events-none mb-1 h-24 w-full" />
              {d.name}
            </button>
          ))}
        </div>
      </section>

      {/* 2. Preview, size and price */}
      <section aria-labelledby="size-heading" className="flex min-w-0 flex-col gap-4">
        <h2 id="size-heading" className="sr-only">2. Preview, size and price</h2>
        <PreviewStage design={design} width={size.w} height={size.h} colour={form.colour} glass={form.glass} onDropDesign={choose} />
        <div className="card grid grid-cols-2 gap-3 md:grid-cols-4">
          <label className="label">Width<input className="field" type="number" min="0" step="any" value={form.width} onChange={(e) => set({ width: e.target.value })} /></label>
          <label className="label">Height<input className="field" type="number" min="0" step="any" value={form.height} onChange={(e) => set({ height: e.target.value })} /></label>
          <label className="label">Unit
            <select className="field" value={form.unit} onChange={(e) => changeUnit(e.target.value as Unit)}>
              <option value="ft">feet</option><option value="mm">mm</option><option value="in">inches</option>
            </select>
          </label>
          <label className="label">Quantity<input className="field" type="number" min="1" step="1" value={form.qty} onChange={(e) => set({ qty: e.target.value })} /></label>
          <label className="label">Rate per sqft (Rs)<input className="field" type="number" min="0" step="any" value={form.rate} onChange={(e) => set({ rate: e.target.value })} /></label>
          <label className="label">Code<input className="field" maxLength={20} placeholder="auto" value={form.code} onChange={(e) => set({ code: e.target.value })} /></label>
          <label className="label">Profile<input className="field" maxLength={60} value={form.profile} onChange={(e) => set({ profile: e.target.value })} /></label>
          <label className="label">Glass
            <select className="field" value={form.glass} onChange={(e) => set({ glass: e.target.value as GlassType })}>
              {Object.entries(GLASS_TYPES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
            </select>
          </label>
          <label className="label">Frame colour
            <select className="field" value={form.colour} onChange={(e) => set({ colour: e.target.value as FrameColour })}>
              {Object.entries(FRAME_COLOURS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
            </select>
          </label>
          <div className="col-span-2 rounded-lg bg-brand-soft p-3 text-sm md:col-span-3" aria-live="polite">
            {line ? (
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <span>Area <b>{line.area.toFixed(2)} sqft</b></span>
                <span>Per unit <b>Rs {money(line.unitPrice)}</b></span>
                <span>Amount <b>Rs {money(line.value)}</b></span>
                <span>GST {settings.gstPct}% <b>Rs {money((line.value * settings.gstPct) / 100)}</b></span>
                <span className="text-base text-brand">With GST <b>Rs {money(line.value * (1 + settings.gstPct / 100))}</b></span>
              </div>
            ) : "Enter width, height, quantity and rate to see the price."}
          </div>
          <div className="col-span-2 flex gap-2 md:col-span-4">
            <button className="btn btn-primary" disabled={!valid} onClick={addItem}>{editing === null ? "Add to quote" : "Update item"}</button>
            {editing !== null && <button className="btn" onClick={() => setEditing(null)}>Cancel edit</button>}
          </div>
        </div>
      </section>

      {/* 3. The quote */}
      <section aria-labelledby="quote-heading" className="card flex flex-col gap-3 self-start">
        <h2 id="quote-heading" className="heading">3. Quotation</h2>
        <label className="label">
          <span>Party name <span aria-hidden="true" className="text-red-700">*</span></span>
          <input className="field" required maxLength={120} value={customer.name} onChange={(e) => setCustomer({ ...customer, name: cleanName(e.target.value) })} />
        </label>
        <label className="label">Site<input className="field" maxLength={160} value={customer.site} onChange={(e) => setCustomer({ ...customer, site: e.target.value })} /></label>
        <label className="label">Phone
          <input className="field" type="tel" inputMode="numeric" autoComplete="off" aria-invalid={!phoneOk} aria-describedby="phone-help" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: cleanPhone(e.target.value) })} />
        </label>
        <p id="phone-help" className={`-mt-2 text-xs ${phoneOk ? "text-slate-600" : "text-red-700"}`}>10 digits</p>
        <p className="text-xs text-slate-600"><span aria-hidden="true" className="text-red-700">*</span> Mandatory field</p>
        {items.length === 0 && <p className="text-sm text-slate-600">No items yet.</p>}
        <ul className="flex flex-col gap-2">
          {items.map((item, i) => {
            const d = getDesign(item.designId)!;
            const l = totals.lines[i];
            return (
              <li key={i} className={`flex gap-2 rounded-lg border p-2 text-xs ${editing === i ? "border-gold-ink bg-amber-50" : "border-slate-300"}`}>
                <DesignSvg spec={d.spec} width={l.widthFt} height={l.heightFt} colour={item.colour} glass={item.glass} className="h-14 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <b>{item.code}</b> {d.name}
                  <div className="text-slate-600">{item.width} × {item.height} {item.unit} · qty {item.qty} · Rs {item.rate}/sqft</div>
                  <div className="font-semibold">Rs {money(l.value)}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <button className="btn-link text-brand" aria-label={`Edit ${item.code}`} onClick={() => editItem(i)}>Edit</button>
                  <button className="btn-link text-red-700" aria-label={`Remove ${item.code}`} onClick={() => removeItem(i)}>Remove</button>
                </div>
              </li>
            );
          })}
        </ul>
        <dl className="grid grid-cols-2 gap-1 border-t pt-2 text-sm">
          <dt>Sub total</dt><dd className="text-right">Rs {money(totals.subTotal)}</dd>
          <dt>GST {settings.gstPct}%</dt><dd className="text-right">Rs {money(totals.gst)}</dd>
          <dt>Round off</dt><dd className="text-right">{money(totals.roundOff)}</dd>
          <dt className="text-base font-bold">Total</dt><dd className="text-right text-base font-bold">Rs {money(totals.total)}</dd>
        </dl>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {!canSave && <p id="save-help" className="text-xs text-slate-600">To save, add at least one item and a party name. A phone number, if entered, needs 10 digits.</p>}
        <button className="btn btn-primary" aria-describedby="save-help" disabled={saving || !canSave} onClick={save}>
          {saving ? "Saving..." : "Save & view quotation"}
        </button>
        <button className="btn" disabled={!items.length && !customer.name} onClick={() => {
          if (confirm("Clear this unsaved quotation?")) { setItems([]); setCustomer(emptyCustomer); setEditing(null); }
        }}>Clear</button>
      </section>
    </div>
  );
}
