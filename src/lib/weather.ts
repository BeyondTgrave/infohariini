import { cached, type CachedResult } from "./cache";
import { LOCATION } from "./constants";
import { fetchJson } from "./http";
import {
  parseWibLocalDateTime,
  startOfWibDay,
  wibDateKey,
} from "./time";

export type WeatherKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "showers"
  | "snow"
  | "thunder"
  | "unknown";

export type WeatherCurrent = {
  time: number;
  temperature: number;
  apparent: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  windGust: number;
  isDay: boolean;
};

export type HourlyPoint = {
  time: number;
  temp: number;
  precipProb: number;
  weatherCode: number;
  humidity: number;
  windSpeed: number;
};

export type DailyPoint = {
  date: string;
  weatherCode: number;
  tMax: number;
  tMin: number;
  sunrise: string;
  sunset: string;
  precipSum: number;
  precipProbMax: number;
  windMax: number;
};

export type MonthDay = {
  date: string;
  weatherCode: number;
  tMax: number;
  tMin: number;
  precipSum: number;
};

export type MonthSummary = {
  totalRain: number;
  avgTemp: number;
  hottest: { date: string; temp: number } | null;
  rainiest: { date: string; precip: number } | null;
  days: number;
};

export type WeatherData = {
  current: WeatherCurrent;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  month: MonthDay[];
  monthSummary: MonthSummary;
};

export type AqiData = {
  time: number;
  pm25: number;
  pm10: number;
  usAqi: number;
  euAqi: number;
  category: string;
  shortCategory: string;
  color: string;
  advice: string;
};

export type BmkgSlot = {
  time: number;
  localDateTime: string;
  temp: number;
  humidity: number;
  weatherDesc: string;
  windSpeed: number;
  windDir: string;
  precipitationMm: number;
};

export type BmkgData = {
  location: {
    desa: string;
    kecamatan: string;
    kotkab: string;
    provinsi: string;
  };
  slots: BmkgSlot[];
};

export type WeatherAlert = {
  title: string;
  detail: string;
  source: "BMKG" | "Open-Meteo";
};

/* ------------------------------------------------------------------ */
/* Kode cuaca WMO (Open-Meteo)                                         */
/* ------------------------------------------------------------------ */

export function weatherCodeInfo(code: number): {
  label: string;
  kind: WeatherKind;
} {
  switch (code) {
    case 0:
      return { label: "Cerah", kind: "clear" };
    case 1:
      return { label: "Cerah Berawan", kind: "partly" };
    case 2:
      return { label: "Berawan", kind: "partly" };
    case 3:
      return { label: "Berawan Tebal", kind: "cloudy" };
    case 45:
    case 48:
      return { label: "Berkabut", kind: "fog" };
    case 51:
    case 53:
    case 55:
      return { label: "Gerimis", kind: "drizzle" };
    case 56:
    case 57:
      return { label: "Gerimis Beku", kind: "drizzle" };
    case 61:
      return { label: "Hujan Ringan", kind: "rain" };
    case 63:
      return { label: "Hujan Sedang", kind: "rain" };
    case 65:
      return { label: "Hujan Lebat", kind: "rain" };
    case 66:
    case 67:
      return { label: "Hujan Beku", kind: "rain" };
    case 71:
    case 73:
    case 75:
      return { label: "Hujan Salju", kind: "snow" };
    case 77:
      return { label: "Butiran Salju", kind: "snow" };
    case 80:
      return { label: "Hujan Lokal Ringan", kind: "showers" };
    case 81:
      return { label: "Hujan Lokal Sedang", kind: "showers" };
    case 82:
      return { label: "Hujan Lokal Lebat", kind: "showers" };
    case 85:
    case 86:
      return { label: "Hujan Salju Lokal", kind: "snow" };
    case 95:
      return { label: "Hujan Petir", kind: "thunder" };
    case 96:
    case 99:
      return { label: "Hujan Petir dengan Es", kind: "thunder" };
    default:
      return { label: "Tidak diketahui", kind: "unknown" };
  }
}

export function bmkgDescToKind(desc: string): WeatherKind {
  const d = desc.toLowerCase();
  if (/petir|kilat/.test(d)) return "thunder";
  if (/hujan lebat|hujan sangat lebat|hujan sedang|hujan ringan|hujan lokal|hujan/.test(d)) {
    return "rain";
  }
  if (/gerimis/.test(d)) return "drizzle";
  if (/kabut|asap/.test(d)) return "fog";
  if (/cerah berawan/.test(d)) return "partly";
  if (/cerah/.test(d)) return "clear";
  if (/berawan/.test(d)) return "cloudy";
  return "cloudy";
}

export function windDirectionLabel(deg: number): string {
  const dirs = ["Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"];
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return dirs[idx];
}

/* ------------------------------------------------------------------ */
/* Open-Meteo forecast                                                 */
/* ------------------------------------------------------------------ */

type OpenMeteoResponse = {
  current?: Record<string, number | string | null>;
  hourly?: {
    time?: string[];
    temperature_2m?: (number | null)[];
    precipitation_probability?: (number | null)[];
    weather_code?: (number | null)[];
    relative_humidity_2m?: (number | null)[];
    wind_speed_10m?: (number | null)[];
  };
  daily?: {
    time?: string[];
    weather_code?: (number | null)[];
    temperature_2m_max?: (number | null)[];
    temperature_2m_min?: (number | null)[];
    sunrise?: string[];
    sunset?: string[];
    precipitation_sum?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
    wind_speed_10m_max?: (number | null)[];
  };
};

function num(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

async function fetchWeather(): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(LOCATION.lat),
    longitude: String(LOCATION.lon),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
    ].join(","),
    hourly: [
      "temperature_2m",
      "precipitation_probability",
      "weather_code",
      "relative_humidity_2m",
      "wind_speed_10m",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
    ].join(","),
    timezone: LOCATION.timezone,
    past_days: "35",
    forecast_days: "7",
    wind_speed_unit: "kmh",
  });

  const raw = await fetchJson<OpenMeteoResponse>(
    `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
  );
  if (!raw.current || !raw.daily || !raw.hourly) {
    throw new Error("Respons Open-Meteo tidak lengkap");
  }

  const nowMs = Date.now();
  const cur = raw.current;
  const currentTimeStr = String(cur.time ?? "");
  const current: WeatherCurrent = {
    time: currentTimeStr ? parseWibLocalDateTime(currentTimeStr) : nowMs,
    temperature: num(cur.temperature_2m),
    apparent: num(cur.apparent_temperature),
    humidity: num(cur.relative_humidity_2m),
    precipitation: num(cur.precipitation),
    weatherCode: num(cur.weather_code),
    cloudCover: num(cur.cloud_cover),
    windSpeed: num(cur.wind_speed_10m),
    windDirection: num(cur.wind_direction_10m),
    windGust: num(cur.wind_gusts_10m),
    isDay: num(cur.is_day, 1) === 1,
  };

  // Hourly: dari awal jam berjalan hingga 24 jam ke depan.
  const hourStart = Math.floor(nowMs / 3_600_000) * 3_600_000;
  const hTimes = raw.hourly.time ?? [];
  const hourly: HourlyPoint[] = [];
  for (let i = 0; i < hTimes.length; i++) {
    const t = parseWibLocalDateTime(hTimes[i]);
    if (t < hourStart || t > hourStart + 24 * 3_600_000) continue;
    hourly.push({
      time: t,
      temp: num(raw.hourly.temperature_2m?.[i]),
      precipProb: num(raw.hourly.precipitation_probability?.[i]),
      weatherCode: num(raw.hourly.weather_code?.[i]),
      humidity: num(raw.hourly.relative_humidity_2m?.[i]),
      windSpeed: num(raw.hourly.wind_speed_10m?.[i]),
    });
  }

  const dTimes = raw.daily.time ?? [];
  const todayKey = wibDateKey(nowMs);
  const monthPrefix = todayKey.slice(0, 7);

  const daily: DailyPoint[] = [];
  const month: MonthDay[] = [];
  for (let i = 0; i < dTimes.length; i++) {
    const date = dTimes[i];
    const point: DailyPoint = {
      date,
      weatherCode: num(raw.daily.weather_code?.[i]),
      tMax: num(raw.daily.temperature_2m_max?.[i]),
      tMin: num(raw.daily.temperature_2m_min?.[i]),
      sunrise: raw.daily.sunrise?.[i] ?? "",
      sunset: raw.daily.sunset?.[i] ?? "",
      precipSum: num(raw.daily.precipitation_sum?.[i]),
      precipProbMax: num(raw.daily.precipitation_probability_max?.[i]),
      windMax: num(raw.daily.wind_speed_10m_max?.[i]),
    };
    if (date >= todayKey && daily.length < 7) daily.push(point);
    if (date.startsWith(monthPrefix) && date <= todayKey) {
      month.push({
        date,
        weatherCode: point.weatherCode,
        tMax: point.tMax,
        tMin: point.tMin,
        precipSum: point.precipSum,
      });
    }
  }

  let totalRain = 0;
  let tempSum = 0;
  let hottest: MonthSummary["hottest"] = null;
  let rainiest: MonthSummary["rainiest"] = null;
  for (const d of month) {
    totalRain += d.precipSum;
    tempSum += (d.tMax + d.tMin) / 2;
    if (!hottest || d.tMax > hottest.temp) hottest = { date: d.date, temp: d.tMax };
    if (!rainiest || d.precipSum > rainiest.precip) {
      rainiest = { date: d.date, precip: d.precipSum };
    }
  }

  const monthSummary: MonthSummary = {
    totalRain: Math.round(totalRain * 10) / 10,
    avgTemp: month.length ? Math.round((tempSum / month.length) * 10) / 10 : 0,
    hottest,
    rainiest,
    days: month.length,
  };

  if (daily.length === 0) {
    daily.push({
      date: todayKey,
      weatherCode: current.weatherCode,
      tMax: Math.round(current.temperature),
      tMin: Math.round(current.temperature),
      sunrise: "",
      sunset: "",
      precipSum: 0,
      precipProbMax: 0,
      windMax: current.windSpeed,
    });
  }

  return { current, hourly, daily, month, monthSummary };
}

export async function getWeather(): Promise<CachedResult<WeatherData> | null> {
  try {
    return await cached("weather:v1", 15 * 60_000, fetchWeather);
  } catch (err) {
    console.error("[weather] gagal memuat:", err instanceof Error ? err.message : err);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Open-Meteo Air Quality                                              */
/* ------------------------------------------------------------------ */

type AirQualityResponse = {
  current?: {
    time?: string;
    pm10?: number | null;
    pm2_5?: number | null;
    us_aqi?: number | null;
    european_aqi?: number | null;
  };
};

function aqiCategory(usAqi: number): {
  category: string;
  shortCategory: string;
  color: string;
  advice: string;
} {
  if (usAqi <= 50) {
    return {
      category: "Baik",
      shortCategory: "Baik",
      color: "#22C55E",
      advice: "Kualitas udara baik untuk aktivitas luar ruangan.",
    };
  }
  if (usAqi <= 100) {
    return {
      category: "Sedang",
      shortCategory: "Sedang",
      color: "#FACC15",
      advice: "Udara dapat diterima; kelompok sangat sensitif sebaiknya mengurangi aktivitas berat di luar.",
    };
  }
  if (usAqi <= 150) {
    return {
      category: "Tidak Sehat bagi Kelompok Sensitif",
      shortCategory: "Sensitif",
      color: "#F97316",
      advice: "Kelompok sensitif (anak, lansia, penderita penyakit pernapasan) sebaiknya membatasi aktivitas luar yang lama.",
    };
  }
  if (usAqi <= 200) {
    return {
      category: "Tidak Sehat",
      shortCategory: "Tidak Sehat",
      color: "#EF4444",
      advice: "Semua orang dapat mulai merasakan dampak; kurangi aktivitas di luar ruangan dan pertimbangkan masker.",
    };
  }
  if (usAqi <= 300) {
    return {
      category: "Sangat Tidak Sehat",
      shortCategory: "Sangat Buruk",
      color: "#A855F7",
      advice: "Hindari aktivitas luar ruangan; tutup jendela dan gunakan pembersih udara bila tersedia.",
    };
  }
  return {
    category: "Berbahaya",
    shortCategory: "Berbahaya",
    color: "#B91C1C",
    advice: "Peringatan kesehatan: tetap di dalam ruangan dan gunakan masker bila harus keluar.",
  };
}

async function fetchAqi(): Promise<AqiData> {
  const params = new URLSearchParams({
    latitude: String(LOCATION.lat),
    longitude: String(LOCATION.lon),
    current: "pm10,pm2_5,us_aqi,european_aqi",
    timezone: LOCATION.timezone,
  });
  const raw = await fetchJson<AirQualityResponse>(
    `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`,
  );
  const cur = raw.current ?? {};
  const usAqi = num(cur.us_aqi);
  const cat = aqiCategory(usAqi);
  return {
    time: cur.time ? parseWibLocalDateTime(cur.time) : Date.now(),
    pm25: num(cur.pm2_5),
    pm10: num(cur.pm10),
    usAqi,
    euAqi: num(cur.european_aqi),
    ...cat,
  };
}

export async function getAqi(): Promise<CachedResult<AqiData> | null> {
  try {
    return await cached("aqi:v1", 30 * 60_000, fetchAqi);
  } catch (err) {
    console.error("[aqi] gagal memuat:", err instanceof Error ? err.message : err);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* BMKG prakiraan cuaca resmi                                          */
/* ------------------------------------------------------------------ */

type BmkgRawSlot = {
  local_datetime?: string;
  t?: number;
  hu?: number;
  weather_desc?: string;
  ws?: number;
  wd?: string;
  tp?: number;
};

type BmkgRawResponse = {
  lokasi?: {
    desa?: string;
    kecamatan?: string;
    kotkab?: string;
    provinsi?: string;
  };
  data?: {
    cuaca?: BmkgRawSlot[] | BmkgRawSlot[][];
  }[];
};

async function fetchBmkg(): Promise<BmkgData> {
  const raw = await fetchJson<BmkgRawResponse>(
    `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(LOCATION.adm4)}`,
    { timeoutMs: 20000 },
  );
  const groups = raw.data?.[0]?.cuaca ?? [];
  const flat: BmkgRawSlot[] = [];
  for (const g of groups as unknown[]) {
    if (Array.isArray(g)) {
      for (const slot of g) flat.push(slot as BmkgRawSlot);
    } else if (g && typeof g === "object") {
      flat.push(g as BmkgRawSlot);
    }
  }
  const slots: BmkgSlot[] = [];
  for (const s of flat) {
    if (!s.local_datetime) continue;
    const time = parseWibLocalDateTime(s.local_datetime);
    if (!Number.isFinite(time)) continue;
    slots.push({
      time,
      localDateTime: s.local_datetime,
      temp: num(s.t),
      humidity: num(s.hu),
      weatherDesc: s.weather_desc ?? "-",
      windSpeed: num(s.ws),
      windDir: s.wd ?? "",
      precipitationMm: num(s.tp),
    });
  }
  slots.sort((a, b) => a.time - b.time);
  if (slots.length === 0) throw new Error("Data prakiraan BMKG kosong");

  return {
    location: {
      desa: raw.lokasi?.desa ?? LOCATION.kelurahan,
      kecamatan: raw.lokasi?.kecamatan ?? "Gambir",
      kotkab: raw.lokasi?.kotkab ?? "Kota Adm. Jakarta Pusat",
      provinsi: raw.lokasi?.provinsi ?? "DKI Jakarta",
    },
    slots,
  };
}

export async function getBmkgForecast(): Promise<CachedResult<BmkgData> | null> {
  try {
    return await cached("bmkg:v1", 60 * 60_000, fetchBmkg);
  } catch (err) {
    console.error("[bmkg] gagal memuat:", err instanceof Error ? err.message : err);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Peringatan cuaca (turunan dari BMKG + Open-Meteo)                   */
/* ------------------------------------------------------------------ */

export function deriveWeatherAlerts(
  weather: WeatherData | null,
  bmkg: BmkgData | null,
  nowMs: number = Date.now(),
): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  const seen = new Set<string>();

  if (bmkg) {
    for (const slot of bmkg.slots) {
      if (slot.time < nowMs - 60 * 60_000) continue;
      if (slot.time > nowMs + 48 * 3_600_000) continue;
      if (/(petir|hujan lebat|hujan sangat lebat|hujan es|angin kencang|puting beliung)/i.test(slot.weatherDesc)) {
        const key = `${slot.weatherDesc}-${slot.localDateTime.slice(0, 10)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const timeLabel = new Intl.DateTimeFormat("id-ID", {
          timeZone: LOCATION.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        })
          .format(new Date(slot.time))
          .replace(":", ".");
        alerts.push({
          title: `BMKG: potensi ${slot.weatherDesc.toLowerCase()}`,
          detail: `Diperkirakan terjadi sekitar pukul ${timeLabel} WIB di ${bmkg.location.kecamatan}, ${bmkg.location.kotkab}.`,
          source: "BMKG",
        });
      }
    }
  }

  if (weather && weather.current.weatherCode >= 95) {
    const info = weatherCodeInfo(weather.current.weatherCode);
    alerts.push({
      title: `Kondisi saat ini: ${info.label.toLowerCase()}`,
      detail:
        "Terdapat potensi hujan petir di sekitar lokasi Anda. Cari tempat berteduh dan hindari area terbuka.",
      source: "Open-Meteo",
    });
  }

  return alerts;
}

export async function getWeatherAlerts(): Promise<WeatherAlert[]> {
  const [weather, bmkg] = await Promise.all([getWeather(), getBmkgForecast()]);
  return deriveWeatherAlerts(weather?.data ?? null, bmkg?.data ?? null);
}

/** Cek cepat apakah data cuaca hari ini valid untuk ditampilkan. */
export function isWeatherFresh(updatedAt: number, maxAgeMs = 2 * 60 * 60_000): boolean {
  return Date.now() - updatedAt <= maxAgeMs;
}

/** Dipakai untuk label tanggal mulai bulan berjalan. */
export function monthToDateStartKey(nowMs: number = Date.now()): string {
  return `${wibDateKey(nowMs).slice(0, 7)}-01`;
}

export function todayStartMs(nowMs: number = Date.now()): number {
  return startOfWibDay(nowMs);
}
