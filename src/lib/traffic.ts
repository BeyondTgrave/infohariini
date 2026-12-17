import { cached, type CachedResult } from "./cache";
import { dbAll, dbBatch } from "./db";
import { fetchJson } from "./http";
import { getWibParts, startOfWibDay } from "./time";
import {
  statusFromIndex,
  TRAFFIC_STATUS_META,
  type TrafficStatus,
} from "./traffic-shared";

export { statusFromIndex, TRAFFIC_STATUS_META };
export type { TrafficStatus };

export type TrafficSegmentDef = {
  id: string;
  name: string;
  shortName: string;
  area: string;
  lat: number;
  lon: number;
  freeFlowDemo: number;
  factorDemo: number;
};

/** Titik sampel diambil dari geometri jalan OpenStreetMap (Overpass). */
export const TRAFFIC_SEGMENTS: TrafficSegmentDef[] = [
  {
    id: "thamrin",
    name: "Jl. M.H. Thamrin",
    shortName: "Thamrin",
    area: "Jakarta Pusat",
    lat: -6.19318,
    lon: 106.82312,
    freeFlowDemo: 48,
    factorDemo: 0.9,
  },
  {
    id: "sudirman",
    name: "Jl. Jend. Sudirman",
    shortName: "Sudirman",
    area: "Jakarta Selatan",
    lat: -6.2106,
    lon: 106.82112,
    freeFlowDemo: 55,
    factorDemo: 1.0,
  },
  {
    id: "gatot-subroto",
    name: "Jl. Gatot Subroto",
    shortName: "Gatot Subroto",
    area: "Jakarta Selatan",
    lat: -6.22963,
    lon: 106.81973,
    freeFlowDemo: 60,
    factorDemo: 0.92,
  },
  {
    id: "tb-simatupang",
    name: "Jl. TB Simatupang",
    shortName: "TB Simatupang",
    area: "Jakarta Selatan",
    lat: -6.29208,
    lon: 106.8052,
    freeFlowDemo: 60,
    factorDemo: 0.95,
  },
  {
    id: "s-parman",
    name: "Jl. Letjen S. Parman",
    shortName: "S. Parman",
    area: "Jakarta Barat",
    lat: -6.17607,
    lon: 106.79268,
    freeFlowDemo: 58,
    factorDemo: 0.9,
  },
  {
    id: "daan-mogot",
    name: "Jl. Daan Mogot",
    shortName: "Daan Mogot",
    area: "Jakarta Barat",
    lat: -6.16215,
    lon: 106.77207,
    freeFlowDemo: 50,
    factorDemo: 0.85,
  },
  {
    id: "yos-sudarso",
    name: "Jl. Yos Sudarso",
    shortName: "Yos Sudarso",
    area: "Jakarta Utara",
    lat: -6.16545,
    lon: 106.87924,
    freeFlowDemo: 58,
    factorDemo: 0.82,
  },
  {
    id: "raya-bekasi",
    name: "Jl. Raya Bekasi",
    shortName: "Raya Bekasi",
    area: "Jakarta Timur",
    lat: -6.1826,
    lon: 106.91282,
    freeFlowDemo: 55,
    factorDemo: 0.84,
  },
];

export type SegmentReading = {
  id: string;
  name: string;
  shortName: string;
  area: string;
  lat: number;
  lon: number;
  currentSpeed: number;
  freeFlowSpeed: number;
  ratio: number;
  index: number;
  status: TrafficStatus;
  confidence: number;
  roadClosure: boolean;
};

export type TrafficIncident = {
  id: string;
  categoryLabel: string;
  description: string;
  from: string;
  to: string;
  lengthKm: number;
  startTime: number | null;
};

export type TrafficHistoryPoint = {
  time: number;
  index: number;
};

export type TrafficBaseline = {
  avgIndex: number;
  delta: number;
  samples: number;
};

export type TrafficData = {
  source: "tomtom" | "demo";
  capturedAt: number;
  index: number;
  status: TrafficStatus;
  segments: SegmentReading[];
  incidents: TrafficIncident[];
  topSegment: SegmentReading | null;
  baseline: TrafficBaseline | null;
  history: TrafficHistoryPoint[];
  partial: boolean;
  expectedSegments: number;
  note?: string;
};

export type TrafficResult = {
  data: TrafficData | null;
  error?: string;
  stale?: boolean;
};

/* ------------------------------------------------------------------ */
/* Status helpers                                                      */
/* ------------------------------------------------------------------ */

export function trafficStatusMeta(status: TrafficStatus) {
  return TRAFFIC_STATUS_META[status];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function averageIndex(readings: { index: number }[]): number {
  if (readings.length === 0) return 0;
  return Math.round(readings.reduce((sum, r) => sum + r.index, 0) / readings.length);
}

function buildReading(
  seg: TrafficSegmentDef,
  params: {
    currentSpeed: number;
    freeFlowSpeed: number;
    roadClosure: boolean;
    confidence: number;
  },
): SegmentReading {
  const ratio = params.roadClosure
    ? 1
    : clamp(1 - params.currentSpeed / Math.max(1, params.freeFlowSpeed), 0, 1);
  const index = Math.round(ratio * 100);
  return {
    id: seg.id,
    name: seg.name,
    shortName: seg.shortName,
    area: seg.area,
    lat: seg.lat,
    lon: seg.lon,
    currentSpeed: Math.round(params.currentSpeed),
    freeFlowSpeed: Math.round(params.freeFlowSpeed),
    ratio: round1(ratio * 100) / 100,
    index,
    status: statusFromIndex(index),
    confidence: params.confidence,
    roadClosure: params.roadClosure,
  };
}

function finalizeTraffic(input: {
  source: TrafficData["source"];
  capturedAt: number;
  segments: SegmentReading[];
  incidents: TrafficIncident[];
  baseline: TrafficBaseline | null;
  history: TrafficHistoryPoint[];
  partial: boolean;
  note?: string;
}): TrafficData {
  const index = averageIndex(input.segments);
  const status = statusFromIndex(index);
  const sorted = [...input.segments].sort((a, b) => b.index - a.index);
  const history = [...input.history].sort((a, b) => a.time - b.time);
  if (history.length === 0 && input.segments.length > 0) {
    history.push({ time: input.capturedAt, index });
  }
  return {
    source: input.source,
    capturedAt: input.capturedAt,
    index,
    status,
    segments: input.segments,
    incidents: input.incidents,
    topSegment: sorted[0] ?? null,
    baseline: input.baseline,
    history,
    partial: input.partial,
    expectedSegments: TRAFFIC_SEGMENTS.length,
    note: input.note,
  };
}

/* ------------------------------------------------------------------ */
/* Demo (tanpa API key) — selalu diberi label "simulasi" di UI         */
/* ------------------------------------------------------------------ */

function demoRatioAt(nowMs: number, segIdx: number): number {
  const p = getWibParts(nowMs);
  const h = p.hour + p.minute / 60;
  const gauss = (center: number, width: number) =>
    Math.exp(-Math.pow((h - center) / width, 2));
  const demand = Math.min(
    1,
    0.1 +
      0.6 * gauss(7.6, 1.05) +
      0.72 * gauss(17.9, 1.45) +
      0.18 * gauss(12.2, 2.4),
  );
  const slot = Math.floor((p.hour * 60 + p.minute) / 30);
  const noise =
    0.5 + 0.5 * Math.sin((slot + 3) * 12.9898 + segIdx * 78.233 + p.day * 4.13);
  return clamp(demand * TRAFFIC_SEGMENTS[segIdx].factorDemo * (0.82 + 0.36 * noise), 0.03, 0.92);
}

function buildDemoReadings(nowMs: number): SegmentReading[] {
  return TRAFFIC_SEGMENTS.map((seg, idx) => {
    const ratio = demoRatioAt(nowMs, idx);
    const currentSpeed = Math.max(4, seg.freeFlowDemo * (1 - ratio));
    return buildReading(seg, {
      currentSpeed,
      freeFlowSpeed: seg.freeFlowDemo,
      roadClosure: false,
      confidence: 0.84,
    });
  });
}

export function buildDemoTraffic(nowMs: number = Date.now()): TrafficData {
  const segments = buildDemoReadings(nowMs);
  const history: TrafficHistoryPoint[] = [];
  const nowFloor = Math.floor(nowMs / 1_800_000) * 1_800_000;
  for (let i = 48; i >= 0; i--) {
    const t = nowFloor - i * 1_800_000;
    const readings = buildDemoReadings(t);
    history.push({ time: t, index: averageIndex(readings) });
  }
  return finalizeTraffic({
    source: "demo",
    capturedAt: nowMs,
    segments,
    incidents: [],
    baseline: null,
    history,
    partial: false,
    note: "Data simulasi. Atur TOMTOM_API_KEY di .env.local untuk menampilkan data lalu lintas live.",
  });
}

/* ------------------------------------------------------------------ */
/* TomTom live                                                         */
/* ------------------------------------------------------------------ */

type TomTomFlowResponse = {
  flowSegmentData?: {
    currentSpeed?: number;
    freeFlowSpeed?: number;
    currentTravelTime?: number;
    freeFlowTravelTime?: number;
    confidence?: number;
    roadClosure?: boolean;
    frc?: string;
  };
};

async function fetchSegmentLive(
  seg: TrafficSegmentDef,
  apiKey: string,
): Promise<SegmentReading> {
  const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?key=${encodeURIComponent(
    apiKey,
  )}&point=${seg.lat},${seg.lon}&unit=kmph`;
  const raw = await fetchJson<TomTomFlowResponse>(url, { timeoutMs: 9000 });
  const d = raw.flowSegmentData;
  if (!d || typeof d.currentSpeed !== "number" || typeof d.freeFlowSpeed !== "number") {
    throw new Error(`Data TomTom tidak valid untuk ${seg.shortName}`);
  }
  return buildReading(seg, {
    currentSpeed: d.currentSpeed,
    freeFlowSpeed: d.freeFlowSpeed,
    roadClosure: Boolean(d.roadClosure),
    confidence: typeof d.confidence === "number" ? d.confidence : 0,
  });
}

type TomTomIncidentRaw = {
  type?: string;
  geometry?: { type?: string; coordinates?: unknown };
  properties?: {
    id?: string;
    iconCategory?: number;
    magnitudeOfDelay?: number;
    startTime?: string;
    endTime?: string;
    from?: string;
    to?: string;
    length?: number;
    delay?: number;
    roadNumbers?: string[];
    events?: { description?: string; code?: number; iconCategory?: number }[];
  };
};

type TomTomIncidentResponse = {
  incidents?: TomTomIncidentRaw[];
};

function incidentCategoryLabel(iconCategory?: number): string {
  switch (iconCategory) {
    case 1:
      return "Kecelakaan";
    case 2:
      return "Kabut";
    case 3:
      return "Cuaca berbahaya";
    case 4:
      return "Bahaya jalan";
    case 5:
      return "Jalan ditutup";
    case 6:
      return "Perbaikan jalan";
    case 7:
      return "Kemacetan";
    case 8:
      return "Lajur ditutup";
    case 9:
    case 10:
    case 11:
    case 12:
    case 13:
    case 14:
      return "Pembatasan lalu lintas";
    default:
      return "Gangguan lalu lintas";
  }
}

async function fetchIncidentsLive(apiKey: string): Promise<TrafficIncident[]> {
  const bbox = "106.68,-6.36,107.02,-6.08";
  const fields =
    "{incidents{type,geometry{type,coordinates},properties{id,iconCategory,magnitudeOfDelay,events{description,code,iconCategory},startTime,endTime,from,to,length,delay,roadNumbers}}}";

  let parsed: TomTomIncidentResponse | null = null;
  let lastError: unknown = null;
  for (const language of ["id-ID", "en-GB"]) {
    const url = `https://api.tomtom.com/traffic/services/5/incidentDetails?key=${encodeURIComponent(
      apiKey,
    )}&bbox=${bbox}&fields=${encodeURIComponent(fields)}&language=${language}&timeValidityFilter=present`;
    try {
      parsed = await fetchJson<TomTomIncidentResponse>(url, { timeoutMs: 9000 });
      break;
    } catch (err) {
      lastError = err;
    }
  }
  if (!parsed) throw lastError ?? new Error("Gagal mengambil insiden TomTom");

  const incidents: TrafficIncident[] = [];
  for (const inc of parsed.incidents ?? []) {
    const p = inc.properties ?? {};
    const event = p.events?.[0];
    const categoryLabel = incidentCategoryLabel(p.iconCategory);
    const description = (event?.description ?? categoryLabel).trim();
    const lengthMeters = typeof p.length === "number" ? p.length : 0;
    incidents.push({
      id: String(p.id ?? `${incidents.length}`),
      categoryLabel,
      description,
      from: p.from ?? "",
      to: p.to ?? "",
      lengthKm:
        lengthMeters > 0 ? Math.round((lengthMeters / 1000) * 10) / 10 : 0,
      startTime: p.startTime ? new Date(p.startTime).getTime() : null,
    });
  }
  return incidents.slice(0, 12);
}

async function storeSnapshots(
  readings: SegmentReading[],
  capturedAt: number,
): Promise<void> {
  const statements = readings.map((r) => ({
    sql: `INSERT INTO traffic_snapshots
          (segment_id, captured_at, index_value, current_speed, free_flow_speed, road_closure, confidence)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [
      r.id,
      capturedAt,
      r.index,
      r.currentSpeed,
      r.freeFlowSpeed,
      r.roadClosure ? 1 : 0,
      r.confidence,
    ],
  }));
  await dbBatch(statements);
}

function wibSlot(ms: number): number {
  const p = getWibParts(ms);
  return p.hour * 2 + (p.minute >= 30 ? 1 : 0);
}

function createSlotBucket(ms: number): number {
  return Math.floor(ms / 1_800_000);
}

async function computeBaseline(
  nowMs: number,
  currentIndex: number,
): Promise<TrafficBaseline | null> {
  try {
    const todayStart = startOfWibDay(nowMs);
    const from = todayStart - 28 * 86_400_000;
    const rows = await dbAll<{ captured_at: number; index_value: number }>(
      `SELECT captured_at, index_value FROM traffic_snapshots
       WHERE captured_at >= ? AND captured_at < ?`,
      [from, todayStart],
    );
    if (rows.length === 0) return null;

    const currentSlot = wibSlot(nowMs);
    const byCapture = new Map<number, { sum: number; n: number }>();
    for (const row of rows) {
      const t = Number(row.captured_at);
      if (wibSlot(t) !== currentSlot) continue;
      const bucket = createSlotBucket(t);
      const acc = byCapture.get(bucket) ?? { sum: 0, n: 0 };
      acc.sum += Number(row.index_value);
      acc.n += 1;
      byCapture.set(bucket, acc);
    }
    if (byCapture.size === 0) return null;

    const captureAverages: number[] = [];
    for (const acc of byCapture.values()) {
      if (acc.n > 0) captureAverages.push(acc.sum / acc.n);
    }
    if (captureAverages.length === 0) return null;

    const avg =
      captureAverages.reduce((sum, v) => sum + v, 0) / captureAverages.length;
    const avgIndex = Math.round(avg);
    return {
      avgIndex,
      delta: Math.round(currentIndex - avg),
      samples: captureAverages.length,
    };
  } catch (err) {
    console.error(
      "[traffic] gagal menghitung baseline:",
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}

async function computeHistory(nowMs: number): Promise<TrafficHistoryPoint[]> {
  try {
    const from = nowMs - 24 * 3_600_000;
    const rows = await dbAll<{ captured_at: number; index_value: number }>(
      `SELECT captured_at, index_value FROM traffic_snapshots
       WHERE captured_at >= ? ORDER BY captured_at ASC`,
      [from],
    );
    const buckets = new Map<number, { sum: number; n: number }>();
    for (const row of rows) {
      const t = Number(row.captured_at);
      const bucket = createSlotBucket(t) * 1_800_000;
      const acc = buckets.get(bucket) ?? { sum: 0, n: 0 };
      acc.sum += Number(row.index_value);
      acc.n += 1;
      buckets.set(bucket, acc);
    }
    return [...buckets.entries()]
      .map(([time, acc]) => ({ time, index: Math.round(acc.sum / Math.max(1, acc.n)) }))
      .sort((a, b) => a.time - b.time);
  } catch (err) {
    console.error(
      "[traffic] gagal memuat riwayat:",
      err instanceof Error ? err.message : err,
    );
    return [];
  }
}

async function buildLiveTraffic(forceIncidents: boolean): Promise<TrafficData> {
  const apiKey = process.env.TOMTOM_API_KEY?.trim();
  if (!apiKey) throw new Error("TOMTOM_API_KEY belum diatur");

  const capturedAt = Date.now();
  const results = await Promise.allSettled(
    TRAFFIC_SEGMENTS.map((seg) => fetchSegmentLive(seg, apiKey)),
  );
  const segments: SegmentReading[] = [];
  const failures: string[] = [];
  results.forEach((res, idx) => {
    if (res.status === "fulfilled") segments.push(res.value);
    else {
      const msg = res.reason instanceof Error ? res.reason.message : String(res.reason);
      failures.push(`${TRAFFIC_SEGMENTS[idx].shortName}: ${msg}`);
    }
  });
  if (failures.length > 0) {
    console.error(`[traffic] ${failures.length} ruas gagal: ${failures.join(" | ")}`);
  }
  if (segments.length === 0) {
    throw new Error(failures[0] ?? "Semua permintaan TomTom gagal");
  }

  const incidentsResult = await cached<TrafficIncident[]>(
    "traffic:incidents:v1",
    30 * 60_000,
    async () => {
      try {
        return await fetchIncidentsLive(apiKey);
      } catch (err) {
        console.error(
          "[traffic] gagal memuat insiden:",
          err instanceof Error ? err.message : err,
        );
        return [];
      }
    },
    { force: forceIncidents },
  );

  const index = averageIndex(segments);
  const baseline = await computeBaseline(capturedAt, index);

  try {
    await storeSnapshots(segments, capturedAt);
  } catch (err) {
    console.error(
      "[traffic] gagal menyimpan snapshot:",
      err instanceof Error ? err.message : err,
    );
  }

  const history = await computeHistory(capturedAt);

  return finalizeTraffic({
    source: "tomtom",
    capturedAt,
    segments,
    incidents: incidentsResult.data,
    baseline,
    history,
    partial: segments.length < TRAFFIC_SEGMENTS.length,
  });
}

export async function getTraffic(
  opts: { force?: boolean } = {},
): Promise<TrafficResult> {
  const apiKey = process.env.TOMTOM_API_KEY?.trim();
  if (!apiKey) {
    return { data: buildDemoTraffic(Date.now()) };
  }

  try {
    const result: CachedResult<TrafficData> = await cached<TrafficData>(
      "traffic:live:v1",
      15 * 60_000,
      () => buildLiveTraffic(Boolean(opts.force)),
      { force: opts.force },
    );
    return { data: result.data, stale: result.stale };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error
          ? err.message
          : "Data lalu lintas gagal dimuat. Coba lagi beberapa saat.",
    };
  }
}

export function formatSpeed(kmh: number): string {
  return `${kmh} km/jam`;
}
