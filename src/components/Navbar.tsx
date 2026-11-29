"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/report", label: "Report" },
    { href: "/track", label: "Track a ticket" },
    { href: "/directory", label: "Directory" },
    { href: "/safety", label: "Safety" },
  ];

  return (
    <header className="w-full bg-surface border-b border-border sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 text-ink hover:opacity-90">
          <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block shrink-0" />
          <span className="font-bold text-[17px] tracking-tight">Animal Rescue Assistant</span>
        </Link>

        {/* Navigation & Controls */}
        <nav className="flex items-center gap-6 sm:gap-8">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[15px] font-medium transition-colors ${
                  isActive
                    ? "text-primary font-bold underline underline-offset-8 decoration-2"
                    : "text-ink hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <Link
            href="/login"
            className="text-[14px] text-muted hover:text-ink transition-colors ml-1 hidden sm:inline-block"
          >
            Staff login
          </Link>
        </nav>
      </div>
    </header>
  );
}
