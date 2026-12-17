import { Suspense } from "react";
import Link from "next/link";
import { Bell, Newspaper, UserRound } from "lucide-react";
import { SITE } from "@/lib/constants";
import { AlertBell } from "./alert-bell";
import { HeaderClock } from "./header-clock";
import { NavBar } from "./nav-bar";
import { SearchBox } from "./search-box";

export function SiteHeader() {
  return (
    <header className="border-b border-white/[0.06] bg-[#060f1d]/85 backdrop-blur-xl md:sticky md:top-0 md:z-50">
      <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-3 py-3.5 sm:gap-4">
          <Link
            href="/"
            aria-label="InfoHariIni — ke beranda"
            className="flex shrink-0 items-center gap-2.5 rounded-xl"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#3b9bff] to-[#1b5fd6] shadow-[0_10px_26px_-10px_rgba(47,139,245,0.95)]">
              <Newspaper className="h-6 w-6 text-white" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[22px] font-extrabold tracking-[-0.02em] text-white">
                InfoHari<span className="text-brand-400">Ini</span>
              </span>
              <span className="mt-1 hidden text-[10.5px] font-medium text-slate-400 sm:block">
                {SITE.tagline}
              </span>
            </span>
          </Link>

          <div className="ml-auto hidden min-w-0 flex-1 justify-end md:flex lg:justify-center">
            <SearchBox className="w-full max-w-[380px]" />
          </div>

          <div className="hidden lg:block">
            <HeaderClock />
          </div>

          <Suspense
            fallback={
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-night-800/60 text-slate-300">
                <Bell className="h-[18px] w-[18px]" />
              </span>
            }
          >
            <AlertBell />
          </Suspense>

          <span
            aria-hidden
            className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-night-700 text-slate-200 sm:grid"
          >
            <UserRound className="h-5 w-5" />
          </span>
        </div>

        <div className="pb-3 md:hidden">
          <SearchBox />
        </div>

        <NavBar />
      </div>
    </header>
  );
}
