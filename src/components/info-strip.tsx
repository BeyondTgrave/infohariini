import { Activity } from "lucide-react";
import { getLatestQuake } from "@/lib/quakes";

export async function InfoStrip() {
  const result = await getLatestQuake().catch(() => null);
  if (!result) return null;
  const q = result.data;

  return (
    <section
      aria-label="Gempa terbaru dari BMKG"
      className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-xs text-slate-400"
    >
      <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-slate-200">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-400" />
        </span>
        <Activity className="h-3.5 w-3.5 text-orange-300" />
        Gempa Terbaru · BMKG
      </span>
      <span className="min-w-0 flex-1 truncate text-slate-300">
        <strong className="font-semibold text-white">
          M {q.magnitude.toLocaleString("id-ID")}
        </strong>{" "}
        · {q.region} · Kedalaman {q.depth}
      </span>
      <span className="shrink-0 text-[11px] text-slate-500">
        {q.dateLabel} · {q.timeLabel}
      </span>
    </section>
  );
}
