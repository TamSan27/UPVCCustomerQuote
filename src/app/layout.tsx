import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = { title: { default: "New quote - UPVC Quote", template: "%s - UPVC Quote" }, description: "Quotations for UPVC windows, doors and partitions" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main id="main" tabIndex={-1} className="mx-auto max-w-[1500px] p-4">{children}</main>
      </body>
    </html>
  );
}
