import { getNewsCountToday, refreshNews } from "./news";
import { getLatestQuake } from "./quakes";
import { getTraffic } from "./traffic";
import { getAqi, getBmkgForecast, getWeather } from "./weather";

export type CronSummary = {
  ok: true;
  ms: number;
  weather: {
    updatedAt: number;
    stale: boolean;
    temp: number;
    monthDays: number;
  } | null;
  aqi: { usAqi: number; category: string } | null;
  bmkg: { slots: number; area: string } | null;
  traffic:
    | {
        source: "tomtom" | "demo";
        index: number;
        status: string;
        segments: number;
        incidents: number;
        stale: boolean;
      }
    | { error: string };
  news: {
    fetchedAt: number;
    feedsOk: number;
    feedsFailed: number;
    failedFeeds: string[];
    inserted: number;
    todayItems: number;
  } | null;
  quake: { magnitude: number; region: string } | null;
};

/**
 * Memaksa refresh seluruh sumber data.
 * Dipakai oleh GET /api/cron dan scheduler internal (src/instrumentation.ts).
 */
export async function runCronTasks(): Promise<CronSummary> {
  const startedAt = Date.now();

  const [weather, aqi, bmkg, traffic, news, quake] = await Promise.all([
    getWeather(),
    getAqi(),
    getBmkgForecast(),
    getTraffic({ force: true }),
    refreshNews(true),
    getLatestQuake(),
  ]);

  let todayItems = 0;
  try {
    todayItems = await getNewsCountToday();
  } catch {
    todayItems = 0;
  }

  return {
    ok: true,
    ms: Date.now() - startedAt,
    weather: weather
      ? {
          updatedAt: weather.updatedAt,
          stale: weather.stale,
          temp: weather.data.current.temperature,
          monthDays: weather.data.month.length,
        }
      : null,
    aqi: aqi ? { usAqi: aqi.data.usAqi, category: aqi.data.shortCategory } : null,
    bmkg: bmkg
      ? { slots: bmkg.data.slots.length, area: bmkg.data.location.kecamatan }
      : null,
    traffic: traffic.data
      ? {
          source: traffic.data.source,
          index: traffic.data.index,
          status: traffic.data.status,
          segments: traffic.data.segments.length,
          incidents: traffic.data.incidents.length,
          stale: Boolean(traffic.stale),
        }
      : { error: traffic.error ?? "Data lalu lintas gagal dimuat" },
    news: news ? { ...news, todayItems } : null,
    quake: quake
      ? { magnitude: quake.data.magnitude, region: quake.data.region }
      : null,
  };
}
