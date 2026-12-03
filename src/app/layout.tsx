import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "UPVC Vendor Quote", description: "Quotations for UPVC windows, doors and partitions" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="no-print flex items-center gap-5 bg-emerald-800 px-5 py-3 text-sm text-white">
          <span className="text-base font-bold">UPVC Quote</span>
          <Link href="/">New quote</Link>
          <Link href="/quotes">Saved quotes</Link>
          <Link href="/settings">Rates &amp; settings</Link>
        </nav>
        <main className="mx-auto max-w-[1500px] p-4">{children}</main>
      </body>
    </html>
  );
}
