import { cached, type CachedResult } from "./cache";
import { fetchJson } from "./http";

export type QuakeData = {
  magnitude: number;
  depth: string;
  region: string;
  dateLabel: string;
  timeLabel: string;
  dateTimeMs: number;
  potential: string;
  felt: string;
  latitude: number | null;
  longitude: number | null;
  shakemapUrl: string | null;
};

type BmkgQuakeResponse = {
  Infogempa?: {
    gempa?: {
      Tanggal?: string;
      Jam?: string;
      DateTime?: string;
      Coordinates?: string;
      Magnitude?: string | number;
      Kedalaman?: string;
      Wilayah?: string;
      Potensi?: string;
      Dirasakan?: string;
      Shakemap?: string;
    };
  };
};

async function fetchLatestQuake(): Promise<QuakeData> {
  const raw = await fetchJson<BmkgQuakeResponse>(
    "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json",
    { timeoutMs: 12000 },
  );
  const g = raw.Infogempa?.gempa;
  if (!g) throw new Error("Data gempa BMKG kosong");

  let latitude: number | null = null;
  let longitude: number | null = null;
  if (g.Coordinates) {
    const [latStr, lonStr] = g.Coordinates.split(",");
    const lat = Number(latStr);
    const lon = Number(lonStr);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      latitude = lat;
      longitude = lon;
    }
  }

  const dateTimeMs = g.DateTime ? new Date(g.DateTime).getTime() : NaN;

  return {
    magnitude: Number(g.Magnitude ?? 0),
    depth: g.Kedalaman ?? "-",
    region: g.Wilayah ?? "-",
    dateLabel: g.Tanggal ?? "",
    timeLabel: g.Jam ?? "",
    dateTimeMs: Number.isFinite(dateTimeMs) ? dateTimeMs : Date.now(),
    potential: g.Potensi ?? "",
    felt: g.Dirasakan ?? "",
    latitude,
    longitude,
    shakemapUrl: g.Shakemap
      ? `https://data.bmkg.go.id/DataMKG/TEWS/${g.Shakemap}`
      : null,
  };
}

export async function getLatestQuake(): Promise<CachedResult<QuakeData> | null> {
  try {
    return await cached("quake:latest:v1", 15 * 60_000, fetchLatestQuake);
  } catch (err) {
    console.error("[quake] gagal memuat:", err instanceof Error ? err.message : err);
    return null;
  }
}
