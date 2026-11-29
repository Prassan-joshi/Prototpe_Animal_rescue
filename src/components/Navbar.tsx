"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { translations, SupportedLanguage } from "@/lib/i18n";
import { Globe } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [lang, setLang] = useState<SupportedLanguage>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("preferred_lang") as SupportedLanguage;
    if (savedLang && ["en", "hi", "mr"].includes(savedLang)) {
      setLang(savedLang);
    }
  }, []);

  const handleLangChange = (newLang: SupportedLanguage) => {
    setLang(newLang);
    localStorage.setItem("preferred_lang", newLang);
  };

  const t = translations[lang] || translations.en;

  const links = [
    { href: "/report", label: t.report },
    { href: "/track", label: t.track },
    { href: "/directory", label: t.directory },
    { href: "/safety", label: t.safety },
  ];

  return (
    <header className="w-full bg-surface border-b border-border sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 text-ink hover:opacity-90">
          <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block shrink-0" />
          <span className="font-bold text-[17px] tracking-tight">{t.appName}</span>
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

          {/* Language selector */}
          <div className="flex items-center gap-1.5 bg-bg border border-border rounded-btn px-2 py-1 text-xs font-semibold text-ink">
            <Globe className="w-3.5 h-3.5 text-muted" />
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => handleLangChange(e.target.value as SupportedLanguage)}
              className="bg-transparent border-none text-xs font-medium cursor-pointer focus:outline-none"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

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
