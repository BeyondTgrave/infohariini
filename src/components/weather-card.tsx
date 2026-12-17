import Link from "next/link";
import { ArrowRight, ArrowUpRight, CloudSun, Droplets, Wind } from "lucide-react";
import { LOCATION } from "@/lib/constants";
import {
  weatherCodeInfo,
  type AqiData,
  type WeatherData,
} from "@/lib/weather";
import { wibWeekdayShort } from "@/lib/time";
import { formatNumberId } from "@/lib/utils";
import { WeatherIcon } from "./weather-icon";

type WeatherCardProps = {
  weather: WeatherData | null;
  aqi: AqiData | null;
  stale?: boolean;
  updatedAt?: number | null;
};

export function WeatherCard({ weather, aqi, stale }: WeatherCardProps) {
  if (!weather) {
    return (
      <section className="card-surface flex min-h-[280px] flex-col items-center justify-center gap-2.5 p-6 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-300">
          <CloudSun className="h-6 w-6" />
        </span>
        <h2 className="text-sm font-semibold text-slate-100">
          Data cuaca belum tersedia
        </h2>
        <p className="max-w-[230px] text-xs leading-relaxed text-slate-400">
          Sumber cuaca sedang tidak merespons. Data akan dicoba kembali saat
          halaman dimuat ulang.
        </p>
        <Link href="/cuaca" className="link-more mt-1">
          Buka halaman cuaca <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  const current = weather.current;
  const info = weatherCodeInfo(current.weatherCode);
  const today = weather.daily[0];
  const days = weather.daily.slice(0, 3);

  return (
    <section
      aria-label="Cuaca hari ini"
      className="relative overflow-hidden rounded-2xl border border-sky-300/20 p-4 text-white shadow-[0_24px_60px_-32px_rgba(37,99,235,0.85)] sm:p-5"
      style={{
        background:
          "linear-gradient(150deg, #12306b 0%, #1a4fae 48%, #2a78dc 100%)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-sky-300/20 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-10 top-8 h-14 w-24 rounded-full bg-white/10 blur-xl"
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10">
              <CloudSun className="h-[18px] w-[18px] text-sky-100" />
            </span>
            <div>
              <h2 className="text-[15px] font-bold leading-tight">
                Cuaca Hari Ini
              </h2>
              <p className="mt-0.5 text-[11px] text-sky-100/75">
                {LOCATION.area} · {LOCATION.city}
              </p>
            </div>
          </div>
          <Link
            href="/cuaca"
            aria-label="Detail cuaca hari ini dan cuaca bulan ini"
            title="Lihat detail cuaca & cuaca bulan ini"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-white/90 transition hover:bg-white/20"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <WeatherIcon
            kind={info.kind}
            isDay={current.isDay}
            className="h-[62px] w-[62px] shrink-0 text-amber-200 drop-shadow-[0_6px_16px_rgba(0,0,0,0.25)]"
            strokeWidth={1.6}
          />
          <div className="min-w-0">
            <span className="block text-[52px] font-bold leading-none tracking-[-0.04em]">
              {Math.round(current.temperature)}°
            </span>
            <p className="mt-1 text-sm font-semibold">{info.label}</p>
            <p className="mt-0.5 text-[11.5px] text-sky-100/80">
              H: {Math.round(today.tMax)}° · L: {Math.round(today.tMin)}° ·
              Terasa {Math.round(current.apparent)}°
            </p>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/10 p-2 backdrop-blur-[2px]">
          {days.map((day, idx) => {
            const dayInfo = weatherCodeInfo(day.weatherCode);
            const label = idx === 0 ? "Hari ini" : wibWeekdayShort(day.date);
            return (
              <div
                key={day.date}
                className="flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-center"
              >
                <span className="text-[11px] font-medium text-sky-100/80">
                  {label}
                </span>
                <WeatherIcon
                  kind={dayInfo.kind}
                  isDay
                  className="h-5 w-5 text-white"
                  strokeWidth={1.9}
                />
                <span className="text-[11.5px] font-semibold text-white">
                  {Math.round(day.tMax)}°{" "}
                  <span className="font-normal text-sky-100/65">
                    / {Math.round(day.tMin)}°
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-[11px] text-sky-50/90">
          <span className="inline-flex min-w-0 items-center gap-2.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Droplets className="h-3.5 w-3.5 text-sky-200" />
              Lembap {Math.round(current.humidity)}%
            </span>
            <span className="text-white/30">•</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Wind className="h-3.5 w-3.5 text-sky-200" />
              {formatNumberId(current.windSpeed)} km/j
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            {stale && (
              <span className="text-[10px] font-medium text-amber-200">
                data mungkin tidak terbaru
              </span>
            )}
            {aqi && (
              <Link
                href="/cuaca#udara"
                title={`Kualitas udara: ${aqi.category}. ${aqi.advice}`}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-white/95 transition hover:bg-white/20"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      aqi.color === "#FACC15" ? "#FDE047" : aqi.color,
                  }}
                />
                AQI {aqi.usAqi} · {aqi.shortCategory}
              </Link>
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
