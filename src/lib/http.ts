export const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) InfoHariIni/1.0 (+personal dashboard)";

export async function fetchJson<T>(
  url: string,
  opts: { timeoutMs?: number; headers?: Record<string, string> } = {},
): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": DEFAULT_USER_AGENT,
      ...opts.headers,
    },
    signal: AbortSignal.timeout(opts.timeoutMs ?? 15000),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} saat mengambil ${url.split("?")[0]}`);
  }
  return (await res.json()) as T;
}

export async function fetchText(
  url: string,
  opts: { timeoutMs?: number; headers?: Record<string, string> } = {},
): Promise<string> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/rss+xml, application/xml, text/xml, text/html, */*",
      "User-Agent": DEFAULT_USER_AGENT,
      ...opts.headers,
    },
    signal: AbortSignal.timeout(opts.timeoutMs ?? 15000),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} saat mengambil ${url.split("?")[0]}`);
  }
  return await res.text();
}
