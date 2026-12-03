import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Saved quotes", template: "%s - UPVC Quote" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
