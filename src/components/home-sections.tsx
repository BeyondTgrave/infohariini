import { getHomeNews } from "@/lib/news";
import { getTraffic } from "@/lib/traffic";
import { getAqi, getWeather } from "@/lib/weather";
import { HeroCarousel } from "./hero-carousel";
import { LatestNews } from "./latest-news";
import { TrafficCard } from "./traffic-card";
import { WeatherCard } from "./weather-card";

export async function HeroSection() {
  const news = await getHomeNews().catch(() => null);
  return <HeroCarousel items={news?.hero ?? []} />;
}

export async function LatestSection() {
  const news = await getHomeNews().catch(() => null);
  return <LatestNews items={news?.latest ?? []} />;
}

export async function WeatherSection() {
  const [weather, aqi] = await Promise.all([getWeather(), getAqi()]);
  return (
    <WeatherCard
      weather={weather?.data ?? null}
      aqi={aqi?.data ?? null}
      stale={Boolean(weather?.stale)}
      updatedAt={weather?.updatedAt ?? null}
    />
  );
}

export async function TrafficSection() {
  const traffic = await getTraffic().catch(() => ({
    data: null,
    error: "Data lalu lintas gagal dimuat.",
    stale: false,
  }));
  return (
    <TrafficCard
      data={traffic.data}
      error={traffic.error}
      stale={Boolean(traffic.stale)}
    />
  );
}
