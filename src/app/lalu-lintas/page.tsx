import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Gauge as GaugeIcon,
  Info,
  MapPin,
  Minus,
  Radio,
  Route,
  ShieldCheck,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { TrafficDayChart } from "@/components/charts/traffic-day-chart";
import { TrafficGauge } from "@/components/gauge";
import { TrafficMap } from "@/components/traffic-map";
import { LOCATION } from "@/lib/constants";
import {
  TRAFFIC_STATUS_META,
  type TrafficMapPoint,
  type TrafficStatus,
} from "@/lib/traffic-shared";
import { getTraffic } from "@/lib/traffic";
import { formatRelativeTimeId, formatWibDateLong, formatWibTime, nowMs } from "@/lib/time";
import { cn, hexToRgba } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lalu Lintas Jakarta Hari Ini",
  description:
    "Indeks kepadatan lalu lintas Jakarta dari 8 ruas jalan utama: status terkini, tren 24 jam, peta, rincian kecepatan, dan insiden.",
};

const STATUS_LEGEND: { status: TrafficStatus; range: string }[] = [
  { status: "lancar", range: "0–20" },
  { status: "ramai", range: "21–40" },
  { status: "padat", range: "41–60" },
  { status: "macet", range: "61–100" },
];

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  small = false,
}: {
  icon: typeof Timer;
  label: string;
  value: string;
  sub: string;
  color: string;
  small?: boolean;
}) {
  return (
    <div className="card-surface flex flex-col p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
        <span
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
          style={{ backgroundColor: hexToRgba(color, 0.14), color }}
        >
          <Icon className="h-4 w-4" />
        </span>
        {label}
      </div>
      <p
        className={cn(
          "mt-3 font-extrabold tracking-tight text-white",
          small ? "text-xl leading-snug" : "text-2xl",
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-[11.5px] leading-snug text-slate-400">{sub}</p>
    </div>
  );
}

export default async function LaluLintasPage() {
  const traffic = await getTraffic().catch(() => ({
    data: null,
    error: "Data lalu lintas gagal dimuat.",
    stale: false,
  }));
  const data = traffic.data;
  const now = nowMs();

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-brand-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Beranda
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
          Lalu Lintas {LOCATION.city}
        </h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-brand-400" />
          Indeks kepadatan dari 8 ruas jalan utama ·{" "}
          <span>{formatWibDateLong(now)}</span>
          {data && <>· Diperbarui {formatWibTime(data.capturedAt)}</>}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        {data?.source === "demo" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 font-semibold text-amber-200">
            <Info className="h-3.5 w-3.5" /> Mode simulasi
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 font-semibold text-emerald-200">
            <Radio className="h-3.5 w-3.5" /> Data live TomTom
          </span>
        )}
        {traffic.stale && (
          <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 font-medium text-amber-200">
            Data mungkin tidak terbaru
          </span>
        )}
      </div>
    </div>
  );

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:px-8">
        {header}
        <div className="card-surface flex min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-300">
            <AlertTriangle className="h-7 w-7" />
          </span>
          <h2 className="text-base font-bold text-slate-100">
            Data lalu lintas belum tersedia
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            {traffic.error ??
              "Sumber lalu lintas sedang tidak merespons dan belum ada data tersimpan."}{" "}
            Jika Anda baru mengatur <code className="font-mono">TOMTOM_API_KEY</code>,
            pastikan kunci valid dan kuota masih tersedia.
          </p>
          <Link href="/lalu-lintas" className="link-more">
            Muat ulang halaman
          </Link>
        </div>
      </div>
    );
  }

  const meta = TRAFFIC_STATUS_META[data.status];
  const isDemo = data.source === "demo";
  const top = data.topSegment;
  const segmentCount = data.segments.length;
  const avgSpeed = Math.round(
    data.segments.reduce((sum, s) => sum + s.currentSpeed, 0) /
      Math.max(1, segmentCount),
  );
  const avgFreeFlow = Math.round(
    data.segments.reduce((sum, s) => sum + s.freeFlowSpeed, 0) /
      Math.max(1, segmentCount),
  );
  const sortedSegments = [...data.segments].sort((a, b) => b.index - a.index);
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

  const baseline = data.baseline;
  const baselineDelta = baseline?.delta ?? 0;

  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:space-y-7 lg:px-8">
      {header}

      {isDemo && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] p-4 text-xs leading-relaxed text-amber-100/90">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>
            <strong className="font-semibold text-amber-100">
              Data simulasi.
            </strong>{" "}
            Angka kepadatan, kecepatan, tren, dan peta di halaman ini dihasilkan
            secara lokal untuk memperagakan tampilan — bukan kondisi jalan
            sebenarnya. Tambahkan{" "}
            <code className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-[11px]">
              TOMTOM_API_KEY
            </code>{" "}
            di <code className="font-mono text-[11px]">.env.local</code> (gratis
            di developer.tomtom.com) lalu muat ulang untuk data live.
          </p>
        </div>
      )}

      <section
        aria-label="Ringkasan kepadatan lalu lintas"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
      >
        <div className="card-surface flex flex-col items-center p-5 lg:col-span-5">
          <div className="flex w-full items-center justify-between gap-2">
            <h2 className="section-title text-base">
              <GaugeIcon className="h-[18px] w-[18px] text-brand-400" />
              Indeks Kepadatan
            </h2>
            <span
              className="inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold leading-none"
              style={{ backgroundColor: meta.badgeBg, color: meta.badgeText }}
            >
              {meta.label}
            </span>
          </div>

          <div className="mt-2 flex w-full justify-center">
            <TrafficGauge value={data.index} color={meta.color} />
          </div>

          <p className="mt-1 text-center text-xs leading-relaxed text-slate-400">
            Rata-rata dari {segmentCount} ruas utama Jakarta. Skala 0 (lancar)
            hingga 100 (macet).
          </p>

          <div className="mt-4 w-full rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-center text-[11.5px] leading-relaxed text-slate-300">
            {baseline ? (
              <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
                {baselineDelta > 0 ? (
                  <ArrowUpRight className="h-4 w-4 text-orange-300" />
                ) : baselineDelta < 0 ? (
                  <ArrowDownRight className="h-4 w-4 text-emerald-300" />
                ) : (
                  <Minus className="h-4 w-4 text-slate-400" />
                )}
                <span
                  className={cn(
                    "font-semibold",
                    baselineDelta > 0
                      ? "text-orange-200"
                      : baselineDelta < 0
                        ? "text-emerald-200"
                        : "text-slate-200",
                  )}
                >
                  {baselineDelta === 0
                    ? "Sama dengan biasanya"
                    : `${Math.abs(baselineDelta)} poin lebih ${baselineDelta > 0 ? "padat" : "lancar"} dari biasanya`}
                </span>{" "}
                <span className="text-slate-400">
                  · rata-rata jam ini {baseline.avgIndex}/100 (
                  {baseline.samples} sampel, 28 hari terakhir)
                </span>
              </span>
            ) : isDemo ? (
              "Mode simulasi: baseline tidak dihitung dan snapshot tidak disimpan."
            ) : (
              "Baseline belum tersedia. Perbandingan dengan jam yang sama di hari-hari sebelumnya akan muncul setelah data live terkumpul beberapa hari."
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 content-start gap-3 sm:gap-4 lg:col-span-7">
          <StatCard
            icon={Timer}
            label="Kecepatan rata-rata"
            value={`${avgSpeed} km/jam`}
            sub={`Dari arus bebas rata-rata ${avgFreeFlow} km/jam`}
            color="#38BDF8"
          />
          <StatCard
            icon={Route}
            label="Ruas terpadat"
            value={top ? top.name : "—"}
            sub={
              top
                ? `Indeks ${top.index}/100 · ${TRAFFIC_STATUS_META[top.status].label} · ${top.currentSpeed} km/jam`
                : "Belum ada data ruas"
            }
            color={top ? TRAFFIC_STATUS_META[top.status].color : "#94A3B8"}
            small
          />
          <StatCard
            icon={TriangleAlert}
            label="Insiden aktif"
            value={isDemo ? "—" : `${data.incidents.length}`}
            sub={
              isDemo
                ? "Tidak tersedia dalam mode simulasi"
                : data.incidents.length > 0
                  ? "Dilaporkan TomTom di wilayah Jakarta"
                  : "Tidak ada laporan insiden saat ini"
            }
            color="#F59E0B"
          />
          <StatCard
            icon={MapPin}
            label="Ruas terpantau"
            value={`${segmentCount}/${data.expectedSegments}`}
            sub={
              data.partial
                ? "Sebagian titik tidak merespons saat pengambilan data"
                : "Semua titik sampel aktif"
            }
            color="#22C55E"
          />
        </div>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="section-title">
              <Activity className="h-[18px] w-[18px] text-brand-400" />
              Tren Indeks 24 Jam
            </h2>
            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-slate-400">
              {isDemo
                ? "Grafik simulasi — pola mengikuti jam sibuk pagi dan sore."
                : data.history.length > 2
                  ? "Dihitung dari snapshot indeks yang tersimpan setiap 30 menit. Garis putus-putus menandai ambang Ramai Lancar (40) dan Padat (60)."
                  : "Tren akan terbentuk seiring snapshot data live terkumpul. Garis putus-putus menandai ambang Ramai Lancar (40) dan Padat (60)."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] text-slate-400">
            {STATUS_LEGEND.map((item) => (
              <span key={item.status} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: TRAFFIC_STATUS_META[item.status].color,
                  }}
                />
                {TRAFFIC_STATUS_META[item.status].label}{" "}
                <span className="text-slate-500">({item.range})</span>
              </span>
            ))}
          </div>
        </div>
        <div className="mt-2">
          <TrafficDayChart
            points={data.history}
            isDemo={isDemo}
            color="#38BDF8"
          />
        </div>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <MapPin className="h-[18px] w-[18px] text-brand-400" />
            Peta Kepadatan
          </h2>
          <span className="text-[11px] text-slate-500">
            8 ruas utama · klik titik untuk detail
          </span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-night-900">
          <TrafficMap
            points={mapPoints}
            variant="full"
            className="h-[360px] w-full sm:h-[440px]"
          />
          {isDemo && (
            <span className="pointer-events-none absolute right-3 top-3 z-[900] rounded-md border border-amber-400/30 bg-[#1a1305]/85 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-200 backdrop-blur-sm">
              Simulasi
            </span>
          )}
        </div>
        <p className="mt-2.5 text-[10.5px] leading-relaxed text-slate-500">
          Peta: © OpenStreetMap contributors. Warna titik menunjukkan status
          kepadatan tiap ruas; klik titik untuk melihat kecepatan dan indeks.
        </p>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <Route className="h-[18px] w-[18px] text-brand-400" />
            Rincian Ruas Jalan
          </h2>
          <span className="text-[11px] text-slate-500">
            Diurutkan dari yang paling padat
          </span>
        </div>
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[10.5px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-4 font-semibold">Ruas Jalan</th>
                <th className="px-4 py-2 font-semibold">Kecepatan</th>
                <th className="px-4 py-2 font-semibold">Indeks Kepadatan</th>
                <th className="px-4 py-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {sortedSegments.map((segment) => {
                const segmentMeta = TRAFFIC_STATUS_META[segment.status];
                return (
                  <tr key={segment.id} className="align-middle">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-100">
                        {segment.name}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-slate-400">
                        {segment.area}
                        {segment.roadClosure ? " · Jalan ditutup" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-100">
                        {segment.currentSpeed} km/jam
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-slate-500">
                        Arus bebas {segment.freeFlowSpeed} km/jam
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, segment.index)}%`,
                              backgroundColor: segmentMeta.color,
                            }}
                          />
                        </div>
                        <span className="w-8 font-bold text-slate-100">
                          {segment.index}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className="inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-bold leading-none"
                        style={{
                          backgroundColor: segmentMeta.badgeBg,
                          color: segmentMeta.badgeText,
                        }}
                      >
                        {segmentMeta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <TriangleAlert className="h-[18px] w-[18px] text-amber-300" />
            Insiden Lalu Lintas
          </h2>
          <span className="text-[11px] text-slate-500">
            TomTom Traffic Incidents
          </span>
        </div>

        {isDemo ? (
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Insiden tidak tersedia dalam mode simulasi. Setelah{" "}
            <code className="font-mono text-[11px]">TOMTOM_API_KEY</code> diatur,
            laporan kecelakaan, perbaikan jalan, dan penutupan lajur akan tampil
            di sini.
          </p>
        ) : data.incidents.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
            Tidak ada insiden yang dilaporkan di wilayah Jakarta saat ini.
          </p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {data.incidents.slice(0, 8).map((incident) => (
              <li
                key={incident.id}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-200">
                    {incident.categoryLabel}
                  </span>
                  {incident.startTime && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-500">
                      <Clock3 className="h-3 w-3" />
                      {formatRelativeTimeId(incident.startTime)}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-100">
                  {incident.description}
                </p>
                {(incident.from || incident.to) && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-slate-400">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                    {incident.from}
                    {incident.from && incident.to ? " → " : ""}
                    {incident.to}
                  </p>
                )}
                {incident.lengthKm > 0 && (
                  <p className="mt-1 text-[10.5px] text-slate-500">
                    Panjang terdampak ± {incident.lengthKm} km
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11px] leading-relaxed text-slate-400">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
          <span>
            <strong className="font-semibold text-slate-300">
              Cara membaca indeks:
            </strong>{" "}
            Setiap ruas dihitung dengan rumus{" "}
            <code className="font-mono">
              1 − kecepatan saat ini ÷ kecepatan arus bebas
            </code>
            , lalu dirata-rata dan dikali 100. Indeks ini merupakan estimasi
            dari {segmentCount} ruas jalan utama yang disampel via TomTom
            Traffic API — bukan kondisi seluruh jalan di Jakarta. Baseline
            membandingkan dengan slot 30 menit yang sama pada 28 hari terakhir
            (data live saja). Insiden berasal dari TomTom Incident Details.
          </span>
        </p>
      </section>
    </div>
  );
}
