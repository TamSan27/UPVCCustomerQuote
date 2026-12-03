"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/", "New quote"], ["/quotes", "Saved quotes"], ["/settings", "Rates & settings"]];

export default function Nav() {
  const path = usePathname();
  const signOut = async () => {
    await fetch("/api/login", { method: "DELETE" });
    // a full load drops every page cached while signed in
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  };
  return (
    <header className="site-header no-print border-b-4 border-gold bg-brand text-white">
      <a className="skip-link" href="#main">Skip to main content</a>
      <nav aria-label="Main" className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2 px-4 py-3 text-sm">
        <span className="mr-4 text-lg font-bold tracking-wide">UPVC <span className="text-gold">Quote</span></span>
        {path !== "/login" && (
          <>
            {LINKS.map(([href, text]) => (
              <Link key={href} href={href} className="nav-link" aria-current={path === href ? "page" : undefined}>{text}</Link>
            ))}
            <button type="button" className="nav-link ml-auto cursor-pointer" onClick={signOut}>Sign out</button>
          </>
        )}
      </nav>
    </header>
  );
}
