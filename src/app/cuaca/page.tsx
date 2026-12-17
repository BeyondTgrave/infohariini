import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Cloud,
  CloudSun,
  Droplets,
  Info,
  MapPin,
  Navigation,
  ShieldCheck,
  Sunrise,
  Sunset,
  Thermometer,
  TriangleAlert,
  Wind,
} from "lucide-react";
import { WeatherMonthlyChart } from "@/components/charts/weather-monthly-chart";
import { WeatherIcon } from "@/components/weather-icon";
import { LOCATION } from "@/lib/constants";
import {
  addDaysToDateKey,
  formatDateKeyLong,
  formatDateKeyShort,
  formatWibDateLong,
  formatWibMonthYear,
  formatWibTime,
  nowMs,
  parseWibLocalDateTime,
  wibDateKey,
  wibWeekdayLong,
} from "@/lib/time";
import { cn, contrastText, formatNumberId } from "@/lib/utils";
import {
  bmkgDescToKind,
  deriveWeatherAlerts,
  getAqi,
  getBmkgForecast,
  getWeather,
  weatherCodeInfo,
  windDirectionLabel,
  type BmkgSlot,
} from "@/lib/weather";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cuaca Jakarta Hari Ini",
  description:
    "Cuaca Jakarta hari ini, prakiraan per jam, prakiraan resmi BMKG, kualitas udara, dan riwayat cuaca harian bulan berjalan.",
};

function safeTimeLabel(local: string): string {
  const ms = local ? parseWibLocalDateTime(local) : NaN;
  return Number.isFinite(ms) ? formatWibTime(ms) : "—";
}

export default async function CuacaPage() {
  const [weatherResult, aqiResult, bmkgResult] = await Promise.all([
    getWeather(),
    getAqi(),
    getBmkgForecast(),
  ]);

  const weather = weatherResult?.data ?? null;
  const aqi = aqiResult?.data ?? null;
  const bmkg = bmkgResult?.data ?? null;
  const alerts = deriveWeatherAlerts(weather, bmkg);
  const now = nowMs();
  const todayKey = wibDateKey(now);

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
          Cuaca {LOCATION.city} Hari Ini
        </h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-brand-400" />
          {LOCATION.kelurahan} ·{" "}
          {bmkg?.location.kotkab ?? LOCATION.area} ·{" "}
          <span>{formatWibDateLong(now)}</span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-night-850/70 px-3 py-1.5 text-slate-300">
          <CloudSun className="h-3.5 w-3.5 text-sky-300" />
          Diperbarui{" "}
          {weatherResult ? formatWibTime(weatherResult.updatedAt) : "—"}
        </span>
        {weatherResult?.stale && (
          <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 font-medium text-amber-200">
            Data mungkin tidak terbaru
          </span>
        )}
      </div>
    </div>
  );

  const alertSection = (
    <section id="peringatan" aria-label="Peringatan cuaca" className="scroll-mt-28">
      {alerts.length > 0 ? (
        <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/[0.13] via-orange-500/[0.06] to-transparent p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-400/25 bg-amber-400/15 text-amber-300">
              <TriangleAlert className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-amber-100">
                Peringatan Cuaca · {alerts.length}
              </h2>
              <ul className="mt-2 space-y-2">
                {alerts.map((alert, index) => (
                  <li
                    key={`${alert.title}-${index}`}
                    className="text-xs leading-relaxed text-amber-50/90"
                  >
                    <strong className="font-semibold text-white">
                      {alert.title}.
                    </strong>{" "}
                    {alert.detail}{" "}
                    <span className="text-amber-200/70">
                      ({alert.source})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] px-4 py-3 text-xs text-emerald-100/85">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
          Tidak ada peringatan cuaca ekstrem dari BMKG untuk 48 jam ke depan.
        </div>
      )}
    </section>
  );

  if (!weather) {
    return (
      <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:px-8">
        {header}
        {alertSection}
        <div className="card-surface flex min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sky-500/10 text-sky-300">
            <Cloud className="h-7 w-7" />
          </span>
          <h2 className="text-base font-bold text-slate-100">
            Data cuaca belum tersedia
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-slate-400">
            Sumber cuaca (Open-Meteo) sedang tidak merespons dan belum ada data
            tersimpan. Coba muat ulang halaman beberapa saat lagi.
          </p>
          <Link href="/cuaca" className="link-more">
            Muat ulang halaman
          </Link>
        </div>
      </div>
    );
  }

  const current = weather.current;
  const info = weatherCodeInfo(current.weatherCode);
  const today = weather.daily[0];
  const sunriseLabel = safeTimeLabel(today.sunrise);
  const sunsetLabel = safeTimeLabel(today.sunset);

  // Kelompokkan prakiraan BMKG per hari (mulai slot yang belum lewat).
  const bmkgGroups: { key: string; label: string; slots: BmkgSlot[] }[] = [];
  if (bmkg) {
    for (const slot of bmkg.slots) {
      if (slot.time < now - 3_600_000) continue;
      if (slot.time > now + 48 * 3_600_000) continue;
      const key = wibDateKey(slot.time);
      let group = bmkgGroups.find((g) => g.key === key);
      if (!group) {
        group = {
          key,
          label:
            key === todayKey
              ? "Hari ini"
              : key === addDaysToDateKey(todayKey, 1)
                ? "Besok"
                : wibWeekdayLong(key),
          slots: [],
        };
        bmkgGroups.push(group);
      }
      group.slots.push(slot);
    }
  }
  const bmkgDays = bmkgGroups.slice(0, 3);
  const monthFirstKey = `${todayKey.slice(0, 7)}-01`;

  const detailItems = [
    {
      icon: Droplets,
      label: "Kelembapan",
      value: `${Math.round(current.humidity)}%`,
    },
    {
      icon: Wind,
      label: "Kecepatan angin",
      value: `${formatNumberId(current.windSpeed)} km/jam`,
    },
    {
      icon: Navigation,
      label: "Arah angin",
      value: `${Math.round(current.windDirection)}° · ${windDirectionLabel(current.windDirection)}`,
    },
    {
      icon: Wind,
      label: "Hembusan angin",
      value: `${formatNumberId(current.windGust)} km/jam`,
    },
    {
      icon: Cloud,
      label: "Tutupan awan",
      value: `${Math.round(current.cloudCover)}%`,
    },
    {
      icon: Droplets,
      label: "Curah hujan saat ini",
      value: `${formatNumberId(current.precipitation)} mm`,
    },
  ];

  const monthSummary = weather.monthSummary;

  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:space-y-7 lg:px-8">
      {header}
      {alertSection}

      <section
        aria-label="Kondisi cuaca saat ini dan kualitas udara"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
      >
        <div
          className="relative overflow-hidden rounded-2xl border border-sky-300/20 p-5 text-white shadow-[0_28px_70px_-36px_rgba(37,99,235,0.9)] sm:p-6 lg:col-span-8 lg:p-7"
          style={{
            background:
              "linear-gradient(150deg, #102b63 0%, #194ba6 46%, #2a78dc 100%)",
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-100/75">
                Kondisi Saat Ini
              </p>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10.5px] text-sky-50/90">
                Open-Meteo · {formatWibTime(current.time)}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5 sm:gap-7">
              <WeatherIcon
                kind={info.kind}
                isDay={current.isDay}
                className="h-24 w-24 shrink-0 text-amber-200 drop-shadow-[0_10px_30px_rgba(0,0,0,0.3)] sm:h-28 sm:w-28"
                strokeWidth={1.5}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="text-[76px] font-extrabold leading-none tracking-[-0.05em] sm:text-[92px]">
                    {Math.round(current.temperature)}°
                  </span>
                  <div>
                    <p className="text-lg font-bold sm:text-xl">{info.label}</p>
                    <p className="mt-1 text-xs text-sky-100/85">
                      Terasa seperti {Math.round(current.apparent)}°C
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-sky-50/90">
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1">
                    Maks {Math.round(today.tMax)}°C
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1">
                    Min {Math.round(today.tMin)}°C
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1">
                    Peluang hujan {today.precipProbMax}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {detailItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-black/10 px-3 py-2.5 backdrop-blur-[2px]"
                >
                  <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-sky-100/70">
                    <item.icon className="h-3.5 w-3.5 text-sky-200" />
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-sky-50/90">
              <span className="inline-flex items-center gap-1.5">
                <Sunrise className="h-4 w-4 text-amber-200" /> Matahari terbit{" "}
                <strong className="font-semibold text-white">
                  {sunriseLabel}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sunset className="h-4 w-4 text-orange-200" /> Terbenam{" "}
                <strong className="font-semibold text-white">
                  {sunsetLabel}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div
          id="udara"
          className="card-surface flex scroll-mt-28 flex-col p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="section-title text-base">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Thermometer className="h-4 w-4" />
              </span>
              Kualitas Udara
            </h2>
            <span className="text-[10.5px] text-slate-500">US AQI</span>
          </div>

          {aqi ? (
            <>
              <div className="mt-5 flex items-end gap-3">
                <span
                  className="text-6xl font-extrabold leading-none tracking-[-0.04em]"
                  style={{
                    color:
                      aqi.color === "#FACC15" ? "#FDE047" : aqi.color,
                  }}
                >
                  {aqi.usAqi}
                </span>
                <span
                  className="mb-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: aqi.color,
                    color: contrastText(aqi.color),
                  }}
                >
                  {aqi.category}
                </span>
              </div>

              <div className="mt-5">
                <div className="relative h-2 rounded-full bg-[linear-gradient(90deg,#22C55E_0%,#FACC15_20%,#F97316_36%,#EF4444_52%,#A855F7_68%,#B91C1C_100%)]">
                  <span
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#0b172a] shadow-[0_0_0_2px_rgba(255,255,255,0.25)]"
                    style={{
                      left: `${Math.min(100, Math.max(0, (aqi.usAqi / 300) * 100))}%`,
                    }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
                  <span>0</span>
                  <span>100</span>
                  <span>200</span>
                  <span>300+</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <p className="text-[10.5px] text-slate-400">PM2.5</p>
                  <p className="mt-1 text-base font-bold text-white">
                    {formatNumberId(aqi.pm25)}{" "}
                    <span className="text-[10.5px] font-medium text-slate-400">
                      µg/m³
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <p className="text-[10.5px] text-slate-400">PM10</p>
                  <p className="mt-1 text-base font-bold text-white">
                    {formatNumberId(aqi.pm10)}{" "}
                    <span className="text-[10.5px] font-medium text-slate-400">
                      µg/m³
                    </span>
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-300">
                {aqi.advice}
              </p>
              <p className="mt-auto pt-4 text-[10.5px] text-slate-500">
                Sumber: Open-Meteo Air Quality · diperbarui{" "}
                {formatWibTime(aqi.time)} · EU AQI {Math.round(aqi.euAqi)}
              </p>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
              <p className="text-sm font-medium text-slate-300">
                Data kualitas udara belum tersedia
              </p>
              <p className="max-w-[220px] text-xs leading-relaxed text-slate-500">
                Sumber sedang tidak merespons. Coba muat ulang beberapa saat
                lagi.
              </p>
            </div>
          )}
        </div>
      </section>

      <section
        aria-label="Prakiraan cuaca per jam"
        className="card-surface p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <Clock3 className="h-[18px] w-[18px] text-brand-400" />
            Prakiraan per Jam
          </h2>
          <span className="text-[11px] text-slate-500">
            24 jam ke depan · Open-Meteo
          </span>
        </div>
        {weather.hourly.length === 0 ? (
          <p className="mt-4 text-xs text-slate-400">
            Data per jam belum tersedia.
          </p>
        ) : (
          <div className="no-scrollbar mt-4 flex gap-2.5 overflow-x-auto pb-1">
            {weather.hourly.map((hour, index) => {
              const hourInfo = weatherCodeInfo(hour.weatherCode);
              return (
                <div
                  key={hour.time}
                  className={cn(
                    "flex min-w-[88px] shrink-0 flex-col items-center gap-2 rounded-xl border px-3 py-3 text-center",
                    index === 0
                      ? "border-brand-400/40 bg-brand-500/10"
                      : "border-white/[0.06] bg-white/[0.02]",
                  )}
                >
                  <span className="text-[11px] font-semibold text-slate-300">
                    {index === 0
                      ? "Sekarang"
                      : formatWibTime(hour.time).replace(" WIB", "")}
                  </span>
                  <WeatherIcon
                    kind={hourInfo.kind}
                    isDay
                    className="h-6 w-6 text-sky-200"
                    strokeWidth={1.9}
                  />
                  <span className="text-sm font-bold text-white">
                    {Math.round(hour.temp)}°
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-sky-300/90">
                    <Droplets className="h-3 w-3" />
                    {hour.precipProb}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section aria-label="Prakiraan cuaca tujuh hari">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <CalendarDays className="h-[18px] w-[18px] text-brand-400" />
            Prakiraan 7 Hari
          </h2>
          <span className="text-[11px] text-slate-500">Open-Meteo</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {weather.daily.map((day, index) => {
            const dayInfo = weatherCodeInfo(day.weatherCode);
            const label =
              index === 0
                ? "Hari ini"
                : index === 1
                  ? "Besok"
                  : wibWeekdayLong(day.date);
            return (
              <div
                key={day.date}
                className={cn(
                  "flex flex-col gap-2 rounded-2xl border p-3.5",
                  index === 0
                    ? "border-sky-300/25 bg-sky-500/10"
                    : "border-white/[0.07] bg-night-850/60",
                )}
              >
                <div>
                  <p className="text-xs font-bold text-slate-100">{label}</p>
                  <p className="mt-0.5 text-[10.5px] text-slate-400">
                    {formatDateKeyShort(day.date)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <WeatherIcon
                    kind={dayInfo.kind}
                    isDay
                    className="h-8 w-8 text-sky-200"
                    strokeWidth={1.8}
                  />
                  <p className="whitespace-nowrap text-sm font-bold text-white">
                    {Math.round(day.tMax)}°{" "}
                    <span className="text-xs font-medium text-slate-400">
                      / {Math.round(day.tMin)}°
                    </span>
                  </p>
                </div>
                <p className="line-clamp-1 text-[11px] font-medium text-slate-300">
                  {dayInfo.label}
                </p>
                <p className="mt-auto inline-flex items-center gap-1 text-[10.5px] text-sky-300/85">
                  <Droplets className="h-3 w-3" />
                  Hujan {day.precipProbMax}% · {formatNumberId(day.precipSum)} mm
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Prakiraan resmi BMKG"
        className="card-surface p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <ShieldCheck className="h-[18px] w-[18px] text-emerald-300" />
            Prakiraan Resmi BMKG
          </h2>
          <span className="text-[11px] text-slate-500">
            Sumber: BMKG · per 3 jam ·{" "}
            {bmkg ? `${bmkg.location.kecamatan}, ${bmkg.location.kotkab}` : "—"}
          </span>
        </div>

        {bmkgDays.length === 0 ? (
          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Prakiraan BMKG belum tersedia saat ini. Data akan dicoba kembali
            pada pembaruan berikutnya.
          </p>
        ) : (
          <div className="mt-4 grid gap-5 lg:grid-cols-3">
            {bmkgDays.map((group) => (
              <div
                key={group.key}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
              >
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <h3 className="text-sm font-bold text-slate-100">
                    {group.label}
                  </h3>
                  <span className="text-[10.5px] text-slate-500">
                    {formatDateKeyShort(group.key)}
                  </span>
                </div>
                <ul className="mt-2 divide-y divide-white/[0.05]">
                  {group.slots.map((slot) => (
                    <li
                      key={slot.localDateTime}
                      className="flex items-start gap-2.5 py-2.5"
                    >
                      <span className="w-10 shrink-0 pt-0.5 text-[11px] font-semibold text-slate-400">
                        {formatWibTime(slot.time).replace(" WIB", "")}
                      </span>
                      <WeatherIcon
                        kind={bmkgDescToKind(slot.weatherDesc)}
                        isDay
                        className="mt-0.5 h-5 w-5 shrink-0 text-sky-200"
                        strokeWidth={1.9}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-100">
                          {slot.weatherDesc}
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-slate-400">
                          Lembap {Math.round(slot.humidity)}% · Angin{" "}
                          {formatNumberId(slot.windSpeed)} km/j
                          {slot.precipitationMm > 0
                            ? ` · Hujan ${formatNumberId(slot.precipitationMm)} mm`
                            : ""}
                        </p>
                      </div>
                      <span className="shrink-0 pt-0.5 text-sm font-bold text-white">
                        {Math.round(slot.temp)}°
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-[10.5px] leading-relaxed text-slate-500">
          Prakiraan cuaca resmi Badan Meteorologi, Klimatologi, dan Geofisika
          (BMKG) untuk kelurahan {bmkg?.location.desa ?? LOCATION.kelurahan}.
          BMKG memperbarui data dua kali sehari.
        </p>
      </section>

      <section
        id="bulan-ini"
        aria-label="Cuaca bulan berjalan"
        className="scroll-mt-28 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">
            <CalendarDays className="h-[18px] w-[18px] text-brand-400" />
            Cuaca Bulan Ini
          </h2>
          <span className="rounded-full border border-white/10 bg-night-850/70 px-3 py-1 text-[11px] font-semibold text-slate-300">
            {formatWibMonthYear(now)} · {monthSummary.days} hari data
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="card-surface p-4">
            <p className="text-[11px] font-medium text-slate-400">
              Total curah hujan
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-sky-300">
              {formatNumberId(monthSummary.totalRain)}{" "}
              <span className="text-sm font-semibold text-slate-400">mm</span>
            </p>
            <p className="mt-1 text-[10.5px] text-slate-500">
              Akumulasi {formatDateKeyLong(monthFirstKey)} –{" "}
              {formatDateKeyShort(todayKey)}
            </p>
          </div>
          <div className="card-surface p-4">
            <p className="text-[11px] font-medium text-slate-400">
              Rata-rata suhu harian
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-orange-300">
              {formatNumberId(monthSummary.avgTemp)}{" "}
              <span className="text-sm font-semibold text-slate-400">°C</span>
            </p>
            <p className="mt-1 text-[10.5px] text-slate-500">
              Dari suhu maksimum & minimum harian
            </p>
          </div>
          <div className="card-surface p-4">
            <p className="text-[11px] font-medium text-slate-400">
              Hari terpanas
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-rose-300">
              {monthSummary.hottest
                ? `${Math.round(monthSummary.hottest.temp)}°C`
                : "—"}
            </p>
            <p className="mt-1 text-[10.5px] text-slate-500">
              {monthSummary.hottest
                ? formatDateKeyLong(monthSummary.hottest.date)
                : "Belum ada data"}
            </p>
          </div>
          <div className="card-surface p-4">
            <p className="text-[11px] font-medium text-slate-400">
              Hari terbasah
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-brand-300">
              {monthSummary.rainiest
                ? `${formatNumberId(monthSummary.rainiest.precip)} mm`
                : "—"}
            </p>
            <p className="mt-1 text-[10.5px] text-slate-500">
              {monthSummary.rainiest
                ? formatDateKeyLong(monthSummary.rainiest.date)
                : "Belum ada data"}
            </p>
          </div>
        </div>

        <div className="card-surface p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Ringkasan Harian
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Data historis {formatDateKeyLong(monthFirstKey)} –{" "}
                {formatDateKeyLong(todayKey)} · bukan prakiraan bulanan
              </p>
            </div>
            <span className="text-[11px] text-slate-500">Open-Meteo</span>
          </div>
          <WeatherMonthlyChart days={weather.month} />
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11px] leading-relaxed text-slate-400">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
          <span>
            <strong className="font-semibold text-slate-300">Catatan:</strong>{" "}
            Kondisi saat ini, prakiraan per jam, prakiraan 7 hari, dan riwayat
            harian berasal dari Open-Meteo. Prakiraan resmi per 3 jam dan
            peringatan cuaca berasal dari BMKG. Kualitas udara menggunakan
            indeks US AQI dari Open-Meteo Air Quality. Data bulan berjalan
            merupakan riwayat (bukan prakiraan) dan dapat berbeda dengan
            pencatatan stasiun resmi.
          </span>
        </p>
      </section>
    </div>
  );
}
