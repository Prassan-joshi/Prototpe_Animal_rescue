"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

interface SidebarProps {
  role: "Coordinator" | "Partner" | "Admin";
  activeItem?: string;
  duplicateCount?: number;
}

export default function StaffSidebar({
  role,
  activeItem,
  duplicateCount = 0,
}: SidebarProps) {
  const pathname = usePathname();

  let navItems: Array<{ label: string; href: string; badge?: number }> = [];

  if (role === "Coordinator") {
    navItems = [
      { label: "Cases", href: "/coordinator" },
      { label: "Partners", href: "/coordinator/partners" },
      { label: "Duplicates", href: "/coordinator?duplicates=true", badge: duplicateCount },
      { label: "Map view", href: "/coordinator/map" },
    ];
  } else if (role === "Partner") {
    navItems = [
      { label: "My assigned cases", href: "/partner" },
      { label: "My availability", href: "/partner/availability" },
      { label: "Completed", href: "/partner?tab=completed" },
    ];
  } else if (role === "Admin") {
    navItems = [
      { label: "Overview", href: "/admin" },
      { label: "Users and roles", href: "/admin/users" },
      { label: "Partner verification", href: "/admin/partners" },
      { label: "Audit log", href: "/admin/audit" },
    ];
  }

  return (
    <aside className="w-[230px] bg-[#193b2d] text-[#e6efe9] flex flex-col justify-between shrink-0 min-h-screen p-5">
      <div>
        {/* Logo / Brand */}
        <Link href="/" className="flex items-center gap-2 mb-8">
          <span className="w-2.5 h-2.5 rounded-full bg-[#9fd3b4] inline-block shrink-0" />
          <span className="font-bold text-[15px] text-[#e6efe9] tracking-tight">
            Animal Rescue Assistant
          </span>
        </Link>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive =
              (activeItem && item.label.toLowerCase() === activeItem.toLowerCase()) ||
              pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[14px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#244d3b] text-white font-semibold"
                    : "text-[#b9cdc1] hover:text-[#ffffff] hover:bg-[#1f4434]"
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="bg-[#e0a63a] text-[#1d2923] text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Role & Sign out */}
      <div className="pt-6 border-t border-[#234d3b] space-y-2">
        <p className="text-[12px] text-[#b9cdc1]">
          Signed in as {role}
        </p>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-[12px] text-[#8ea898] hover:text-[#e6efe9] font-medium underline underline-offset-2"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
