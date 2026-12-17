"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavBar() {
  const pathname = usePathname();
  // Simpan pathname saat dropdown dibuka; otomatis tertutup ketika rute berubah.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenPath(null);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPath(null);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const childActive = NAV_ITEMS.some((item) =>
    item.children?.some((child) => isActive(pathname, child.href)),
  );

  return (
    <nav
      aria-label="Navigasi utama"
      className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto pb-0.5 text-sm font-medium sm:gap-1.5 lg:overflow-visible"
    >
      {NAV_ITEMS.map((item) => {
        if (!item.children) {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative shrink-0 rounded-lg px-3 py-2.5 transition-colors",
                active
                  ? "font-semibold text-brand-400"
                  : "text-slate-300 hover:text-white",
              )}
            >
              {item.label}
              {active && (
                <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-brand-400" />
              )}
            </Link>
          );
        }

        // Lainnya: tautan biasa di layar kecil (nav dapat di-scroll),
        // dropdown di layar besar.
        return (
          <div key={item.label} className="contents lg:relative lg:block">
            <Link
              href={item.href}
              className={cn(
                "relative shrink-0 rounded-lg px-3 py-2.5 transition-colors lg:hidden",
                childActive
                  ? "font-semibold text-brand-400"
                  : "text-slate-300 hover:text-white",
              )}
            >
              {item.label}
              {childActive && (
                <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-brand-400" />
              )}
            </Link>

            <div ref={dropdownRef} className="relative hidden shrink-0 lg:block">
              <button
                type="button"
                onClick={() => setOpenPath(open ? null : pathname)}
                aria-expanded={open}
                aria-haspopup="menu"
                className={cn(
                  "relative inline-flex items-center gap-1 rounded-lg px-3 py-2.5 transition-colors",
                  childActive || open
                    ? "font-semibold text-brand-400"
                    : "text-slate-300 hover:text-white",
                )}
              >
                {item.label}
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    open && "rotate-180",
                  )}
                />
                {childActive && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-brand-400" />
                )}
              </button>

              {open && (
                <div
                  role="menu"
                  className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-white/10 bg-[#0b172a] p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
                >
                  {item.children.map((child) => {
                    const active = isActive(pathname, child.href);
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        role="menuitem"
                        className={cn(
                          "flex flex-col gap-0.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05]",
                          active && "bg-brand-500/10",
                        )}
                      >
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            active ? "text-brand-300" : "text-slate-100",
                          )}
                        >
                          {child.label}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {child.description}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
