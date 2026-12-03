"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { money } from "@/lib/pricing";
import type { Quote } from "@/lib/types";

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/quotes").then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQuotes(data);
    }).catch((e) => setError(e.message));
  }, []);

  const remove = async (q: Quote) => {
    if (!confirm(`Delete quote ${q.number} for ${q.customer.name}?`)) return;
    const res = await fetch(`/api/quotes/${q.id}`, { method: "DELETE" });
    if (res.ok) setQuotes((list) => list!.filter((x) => x.id !== q.id));
    else setError("Delete failed");
  };

  const shown = quotes?.filter((q) => `${q.number} ${q.customer.name} ${q.customer.site}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="card mx-auto max-w-4xl">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h1 className="heading mr-auto !text-lg">Saved quotes</h1>
        <input className="field !w-64" type="search" aria-label="Search saved quotes" placeholder="Search party, site or number" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <p role="status" className="sr-only">{shown ? `${shown.length} quote(s) shown` : ""}</p>
      {!shown && !error && <p role="status">Loading...</p>}
      {shown?.length === 0 && <p className="text-slate-600">No quotes found.</p>}
      {!!shown?.length && (
        <div className="overflow-x-auto" role="region" aria-label="Saved quotes table" tabIndex={0}>
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left"><th className="py-2">Number</th><th>Date</th><th>Party</th><th>Site</th><th className="text-right">Total</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {shown.map((q) => (
              <tr key={q.id} className="border-b">
                <td className="py-2"><Link className="btn-link text-brand" href={`/quotes/${q.id}`}>{q.number}</Link></td>
                <td>{new Date(q.date).toLocaleDateString("en-GB")}</td>
                <td>{q.customer.name}</td>
                <td>{q.customer.site}</td>
                <td className="text-right">Rs {money(q.total)}</td>
                <td className="text-right"><button className="btn-link text-red-700" aria-label={`Delete quote ${q.number}`} onClick={() => remove(q)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
