import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  ExternalLink,
  Radio,
} from "lucide-react";
import {
  TRAFFIC_STATUS_META,
  type TrafficMapPoint,
} from "@/lib/traffic-shared";
import type { TrafficData } from "@/lib/traffic";
import { TrafficMap } from "./traffic-map";

type TrafficCardProps = {
  data: TrafficData | null;
  error?: string;
  stale?: boolean;
};

export function TrafficCard({ data, error, stale }: TrafficCardProps) {
  if (!data) {
    return (
      <section
        aria-label="Info lalu lintas"
        className="card-surface flex min-h-[230px] flex-col items-center justify-center gap-2.5 p-5 text-center"
      >
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-500/10 text-amber-300">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h2 className="text-sm font-semibold text-slate-100">
          Data lalu lintas belum tersedia
        </h2>
        <p className="max-w-[240px] text-xs leading-relaxed text-slate-400">
          {error ??
            "Sumber lalu lintas sedang tidak merespons. Coba muat ulang beberapa saat lagi."}
        </p>
        <Link href="/lalu-lintas" className="link-more mt-1">
          Buka halaman lalu lintas <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  const meta = TRAFFIC_STATUS_META[data.status];
  const top = data.topSegment;
  const isDemo = data.source === "demo";
  const isBusy = data.index > 20 && top;

  const headline = isBusy
    ? `${top.shortName}: ${meta.label}`
    : "Arus lalu lintas Jakarta terpantau lancar";

  const description = isBusy
    ? `Indeks ${data.index}/100 — ${top.name} paling padat (${top.currentSpeed} km/jam dari arus bebas ${top.freeFlowSpeed} km/jam).`
    : `Indeks ${data.index}/100 dari ${data.segments.length} ruas utama yang dipantau.`;

  const mapPoints: TrafficMapPoint[] = data.segments.map((segment) => ({
    id: segment.id,
    name: segment.name,
    shortName: segment.shortName,
    area: segment.area,
    lat: segment.lat,
    lon: segment.lon,
    index: segment.index,
    status: segment.status,
    currentSpeed: segment.currentSpeed,
    freeFlowSpeed: segment.freeFlowSpeed,
    roadClosure: segment.roadClosure,
  }));

  const incidentCount = data.incidents.length;

  return (
    <section
      aria-label="Info lalu lintas Jakarta"
      className="card-surface flex flex-col p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-emerald-300/15 bg-emerald-400/10 text-emerald-300">
            <Car className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <h2 className="whitespace-nowrap text-[14.5px] font-bold leading-tight text-slate-50">
              Info Lalu Lintas
            </h2>
            <p className="mt-0.5 whitespace-nowrap text-[11px] text-slate-400">
              Jakarta · {data.segments.length} ruas
            </p>
          </div>
        </div>
        <span
          className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-bold leading-none"
          style={{ backgroundColor: meta.badgeBg, color: meta.badgeText }}
          title={`Status lalu lintas: ${meta.label}`}
        >
          {meta.label}
        </span>
      </div>

      <div className="relative mt-3.5 h-[112px] overflow-hidden rounded-xl border border-white/10 bg-night-900">
        <TrafficMap points={mapPoints} variant="mini" className="h-full w-full" />
        <div className="pointer-events-none absolute bottom-2 left-2 z-[900] flex items-center gap-1.5">
          {isDemo ? (
            <span className="rounded-md border border-amber-400/30 bg-[#1a1305]/80 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-200 backdrop-blur-sm">
              Simulasi
            </span>
          ) : (
            <span
              title="Data live dari TomTom Traffic API"
              className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-[#06101f]/80 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-200 backdrop-blur-sm"
            >
              <Radio className="h-2.5 w-2.5" /> Live
            </span>
          )}
        </div>
        <span className="pointer-events-none absolute bottom-2 right-2 z-[900] text-[9px] text-slate-300/85">
          © OpenStreetMap
        </span>
      </div>

      <div className="mt-3">
        <h3 className="line-clamp-1 text-[14.5px] font-bold tracking-[-0.005em] text-slate-50">
          {headline}
        </h3>
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-slate-400">
          {description}
          {incidentCount > 0 ? ` ${incidentCount} insiden dilaporkan.` : ""}
        </p>
      </div>

      {isDemo ? (
        <p className="mt-2 rounded-lg border border-amber-400/15 bg-amber-400/[0.07] px-2.5 py-1.5 text-[10.5px] leading-snug text-amber-200/90">
          Data simulasi — atur <code className="font-mono">TOMTOM_API_KEY</code>{" "}
          untuk data live.
        </p>
      ) : stale ? (
        <p className="mt-2 text-[10.5px] text-amber-200/90">
          Data mungkin tidak terbaru — sumber sedang tidak merespons.
        </p>
      ) : null}

      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="truncate">
          Indeks{" "}
          <strong className="font-semibold text-slate-200">
            {data.index}/100
          </strong>{" "}
          · {data.segments.length}/{data.expectedSegments} ruas
        </span>
        <Link
          href="/lalu-lintas"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-400 transition hover:text-brand-300"
        >
          Detail <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </section>
  );
}
