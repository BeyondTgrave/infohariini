/** Modul ringan (tanpa dependensi server) agar aman diimpor komponen client. */

export type TrafficStatus = "lancar" | "ramai" | "padat" | "macet";

export const TRAFFIC_STATUS_META: Record<
  TrafficStatus,
  { label: string; color: string; badgeBg: string; badgeText: string }
> = {
  lancar: {
    label: "Lancar",
    color: "#22C55E",
    badgeBg: "#16A34A",
    badgeText: "#FFFFFF",
  },
  ramai: {
    label: "Ramai Lancar",
    color: "#FACC15",
    badgeBg: "#A16207",
    badgeText: "#FFFFFF",
  },
  padat: {
    label: "Padat",
    color: "#F97316",
    badgeBg: "#C2410C",
    badgeText: "#FFFFFF",
  },
  macet: {
    label: "Macet",
    color: "#EF4444",
    badgeBg: "#DC2626",
    badgeText: "#FFFFFF",
  },
};

export function statusFromIndex(index: number): TrafficStatus {
  if (index <= 20) return "lancar";
  if (index <= 40) return "ramai";
  if (index <= 60) return "padat";
  return "macet";
}

/** Titik yang dikirim ke peta Leaflet (client component). */
export type TrafficMapPoint = {
  id: string;
  name: string;
  shortName: string;
  area: string;
  lat: number;
  lon: number;
  index: number;
  status: TrafficStatus;
  currentSpeed: number;
  freeFlowSpeed: number;
  roadClosure: boolean;
};
