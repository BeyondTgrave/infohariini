/** Pembungkus Date.now() agar komponen server tidak dianggap impure oleh aturan lint React. */
export function nowMs(): number {
  return Date.now();
}

export const WIB_TZ = "Asia/Jakarta";
/** WIB tidak mengenal DST, jadi offset tetap UTC+7. */
export const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export type WibParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const partsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: WIB_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const longDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TZ,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const weekdayShortFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TZ,
  weekday: "short",
});

const weekdayLongFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TZ,
  weekday: "long",
});

const monthShortFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TZ,
  month: "short",
});

const monthLongFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TZ,
  month: "long",
  year: "numeric",
});

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function getWibParts(date: Date | number = new Date()): WibParts {
  const d = typeof date === "number" ? new Date(date) : date;
  const parts = partsFormatter.formatToParts(d);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: pick("year"),
    month: pick("month"),
    day: pick("day"),
    hour: pick("hour"),
    minute: pick("minute"),
    second: pick("second"),
  };
}

/** "YYYY-MM-DD" menurut kalender WIB. */
export function wibDateKey(date: Date | number = new Date()): string {
  const p = getWibParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Timestamp (ms) pukul 00:00 WIB pada tanggal tersebut. */
export function startOfWibDay(date: Date | number = new Date()): number {
  const p = getWibParts(date);
  return Date.UTC(p.year, p.month - 1, p.day) - WIB_OFFSET_MS;
}

export function dateKeyToStartMs(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return Date.UTC(y, m - 1, d) - WIB_OFFSET_MS;
}

/** Tanggal dari key "YYYY-MM-DD" menjadi Date pada jam 12:00 WIB (aman untuk format). */
function dateKeyAsWibNoon(dateKey: string): Date {
  return new Date(dateKeyToStartMs(dateKey) + 12 * 60 * 60 * 1000);
}

/** Dari key tanggal WIB ke key tanggal + n hari. */
export function addDaysToDateKey(dateKey: string, days: number): string {
  const ms = dateKeyToStartMs(dateKey) + days * 24 * 60 * 60 * 1000;
  return wibDateKey(ms);
}

export function formatWibTime(date: Date | number = new Date()): string {
  const p = getWibParts(date);
  return `${pad(p.hour)}.${pad(p.minute)} WIB`;
}

export function formatWibClock(date: Date | number = new Date()): {
  date: string;
  time: string;
} {
  const d = typeof date === "number" ? new Date(date) : date;
  return {
    date: longDateFormatter.format(d),
    time: formatWibTime(d),
  };
}

export function formatWibDateLong(date: Date | number = new Date()): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return longDateFormatter.format(d);
}

export function formatWibShort(date: Date | number = new Date()): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return shortDateFormatter.format(d);
}

export function formatWibTimeFromMs(ms: number): string {
  return formatWibTime(new Date(ms));
}

export function formatDateKeyShort(dateKey: string): string {
  return shortDateFormatter.format(dateKeyAsWibNoon(dateKey));
}

export function formatDateKeyLong(dateKey: string): string {
  return longDateFormatter.format(dateKeyAsWibNoon(dateKey));
}

export function wibWeekdayShort(dateKey: string): string {
  return weekdayShortFormatter.format(dateKeyAsWibNoon(dateKey));
}

export function wibWeekdayLong(dateKey: string): string {
  return weekdayLongFormatter.format(dateKeyAsWibNoon(dateKey));
}

export function wibMonthShort(dateKey: string): string {
  return monthShortFormatter.format(dateKeyAsWibNoon(dateKey));
}

export function formatWibMonthYear(date: Date | number = new Date()): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return monthLongFormatter.format(d);
}

/** Contoh: "17 Des 2026 · 11.52 WIB" */
export function formatWibDateTime(ms: number): string {
  return `${formatWibShort(ms)} · ${formatWibTime(ms)}`;
}

/** "YYYY-MM-DD HH:mm:ss" yang dibaca sebagai waktu WIB. */
export function parseWibLocalDateTime(value: string): number {
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  return new Date(`${normalized}+07:00`).getTime();
}

export function formatRelativeTimeId(
  timestampMs: number,
  nowMs: number = Date.now(),
): string {
  const diff = Math.max(0, nowMs - timestampMs);
  if (diff < 60_000) return "baru saja";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${minutes} menit yang lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam yang lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "kemarin";
  if (days < 7) return `${days} hari yang lalu`;
  return formatWibShort(timestampMs);
}

export function isValidDateMs(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}
