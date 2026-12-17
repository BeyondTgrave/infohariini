"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { formatWibClock } from "@/lib/time";

export function HeaderClock() {
  const [clock, setClock] = useState<{ date: string; time: string } | null>(null);

  useEffect(() => {
    const tick = () => setClock(formatWibClock(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex shrink-0 flex-col items-end leading-tight">
      <span className="text-xs font-semibold text-slate-200">
        {clock?.date ?? "Memuat tanggal…"}
      </span>
      <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
        <Clock3 className="h-3 w-3" />
        {clock?.time ?? "--.-- WIB"}
      </span>
    </div>
  );
}
