import { cache } from "react";
import { XMLParser } from "fast-xml-parser";
import { cached } from "./cache";
import { NEWS_CATEGORIES, type NewsCategorySlug, type OtherCategorySlug } from "./constants";
import { dbAll, dbBatch } from "./db";
import { fetchText } from "./http";
import { startOfWibDay, wibDateKey } from "./time";

/* ------------------------------------------------------------------ */
/* Tipe data                                                           */
/* ------------------------------------------------------------------ */

export type NewsItem = {
  id: number;
  url: string;
  title: string;
  summary: string;
  source: string;
  category: NewsCategorySlug;
  imageUrl: string | null;
  publishedAt: number;
};

export type TrendingTopic = {
  topic: string;
  query: string;
  count: number;
  sourceCount: number;
  imageUrl: string | null;
  latestPublishedAt: number;
};

export type HomeNews = {
  hero: NewsItem[];
  latest: NewsItem[];
  featured: NewsItem[];
  topics: TrendingTopic[];
  todayCount: number;
  generatedAt: number;
};

export type NewsRefreshSummary = {
  fetchedAt: number;
  feedsOk: number;
  feedsFailed: number;
  failedFeeds: string[];
  inserted: number;
  todayItems?: number;
};

/* ------------------------------------------------------------------ */
/* Konfigurasi feed                                                    */
/* ------------------------------------------------------------------ */

type FeedConfig = {
  url: string;
  source: string;
  category: NewsCategorySlug;
  maxItems?: number;
  kind?: "google";
};

const FEEDS: FeedConfig[] = [
  // Nasional
  { url: "https://www.cnnindonesia.com/nasional/rss", source: "CNN Indonesia", category: "nasional" },
  { url: "https://feed.liputan6.com/rss/news", source: "Liputan6", category: "nasional" },
  { url: "https://www.antaranews.com/rss/terkini.xml", source: "Antara", category: "nasional" },
  // Jakarta (Agregator Google News, artikel 24 jam terakhir)
  {
    url: "https://news.google.com/rss/search?q=Jakarta+when:1d&hl=id&gl=ID&ceid=ID:id",
    source: "Google News",
    category: "jakarta",
    maxItems: 40,
    kind: "google",
  },
  // Ekonomi
  { url: "https://www.cnbcindonesia.com/market/rss", source: "CNBC Indonesia", category: "ekonomi" },
  { url: "https://www.cnnindonesia.com/ekonomi/rss", source: "CNN Indonesia", category: "ekonomi" },
  { url: "https://feed.liputan6.com/rss/bisnis", source: "Liputan6", category: "ekonomi" },
  { url: "https://www.antaranews.com/rss/ekonomi.xml", source: "Antara", category: "ekonomi" },
  // Kesehatan
  { url: "https://feed.liputan6.com/rss/kesehatan", source: "Liputan6", category: "kesehatan" },
  // Internasional
  { url: "https://www.cnnindonesia.com/internasional/rss", source: "CNN Indonesia", category: "internasional" },
  { url: "https://feed.liputan6.com/rss/global", source: "Liputan6", category: "internasional" },
  // Teknologi, Olahraga, Hiburan
  { url: "https://www.cnnindonesia.com/teknologi/rss", source: "CNN Indonesia", category: "tekno" },
  { url: "https://www.cnnindonesia.com/olahraga/rss", source: "CNN Indonesia", category: "olahraga" },
  { url: "https://www.cnnindonesia.com/hiburan/rss", source: "CNN Indonesia", category: "hiburan" },
];

const NEWS_REFRESH_KEY = "news:refresh:v1";
const NEWS_REFRESH_TTL = 10 * 60_000;
const NEWS_RETENTION_MS = 30 * 24 * 3_600_000;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  cdataPropName: "#cdata",
  textNodeName: "#text",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
});

/* ------------------------------------------------------------------ */
/* Util teks & parsing                                                 */
/* ------------------------------------------------------------------ */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  copy: "©",
  reg: "®",
  trade: "™",
  middot: "·",
  bull: "•",
};

function decodeEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return _;
      }
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      try {
        return String.fromCodePoint(Number(dec));
      } catch {
        return _;
      }
    })
    .replace(/&([a-zA-Z]+);/g, (match, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

export function cleanText(input: string): string {
  let s = decodeEntities(input);
  s = s
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  s = decodeEntities(s);
  return s.replace(/\s+/g, " ").trim();
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

type XmlRecord = Record<string, unknown>;

function asRecord(value: unknown): XmlRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as XmlRecord)
    : null;
}

function asArray(value: unknown): unknown[] {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function textOf(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join(" ");
  const rec = asRecord(value);
  if (!rec) return "";
  if ("#cdata" in rec) {
    const cdata = textOf(rec["#cdata"]);
    if (cdata) return cdata;
  }
  if ("#text" in rec) {
    const text = textOf(rec["#text"]);
    if (text) return text;
  }
  // beberapa node (mis. media:content) tidak punya teks, cukup lewati
  return "";
}

function attrOf(value: unknown, attr: string): string {
  const rec = asRecord(value);
  if (!rec) return "";
  const v = rec[`@_${attr}`];
  return typeof v === "string" ? v : "";
}

function normalizeUrl(raw: string): string | null {
  try {
    const cleaned = decodeEntities(raw.trim());
    if (!cleaned) return null;
    const u = new URL(cleaned);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(key)) u.searchParams.delete(key);
    }
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

function isUsableImage(url: string): boolean {
  const u = url.toLowerCase();
  if (!/^https?:\/\//.test(u)) return false;
  if (/(feedburner|doubleclick|google-analytics|pixel\.|1x1|spacer\.|feeds\.|\.svg(\?|$))/.test(u)) {
    return false;
  }
  if (u.startsWith("data:")) return false;
  return true;
}

function pickImage(item: XmlRecord, rawHtml: string): string | null {
  const candidates: string[] = [];

  for (const enc of asArray(item.enclosure)) {
    const url = attrOf(enc, "url");
    if (url) candidates.push(url);
  }
  for (const mc of asArray(item["media:content"])) {
    const url = attrOf(mc, "url");
    if (url) candidates.push(url);
  }
  for (const mt of asArray(item["media:thumbnail"])) {
    const url = attrOf(mt, "url");
    if (url) candidates.push(url);
  }
  for (const match of rawHtml.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    candidates.push(match[1]);
  }

  for (let c of candidates) {
    c = decodeEntities(c.trim()).replace(/^\/\//, "https://");
    if (isUsableImage(c)) return c;
  }
  return null;
}

type ParsedItem = {
  url: string;
  title: string;
  summary: string;
  source: string;
  category: NewsCategorySlug;
  imageUrl: string | null;
  publishedAt: number;
};

function parseFeedXml(xml: string, feed: FeedConfig): ParsedItem[] {
  const parsed = xmlParser.parse(xml) as unknown;
  const rss = asRecord(parsed);
  const channel = asRecord(rss?.rss ? asRecord(rss.rss)?.channel : undefined);
  const rawItems = asArray(channel?.item);
  const now = Date.now();
  const isGoogle = feed.kind === "google";
  const items: ParsedItem[] = [];

  for (const raw of rawItems) {
    const item = asRecord(raw);
    if (!item) continue;

    let title = cleanText(textOf(item.title));
    let source = feed.source;

    if (isGoogle) {
      const rawSource = cleanText(textOf(item.source));
      if (rawSource) {
        source = rawSource;
        const suffix = ` - ${rawSource}`;
        if (title.endsWith(suffix)) {
          title = title.slice(0, -suffix.length).trim();
        }
      }
    }

    if (!title) continue;

    const link =
      textOf(item.link) ||
      attrOf(item.link, "href") ||
      textOf(item.guid) ||
      "";
    const url = normalizeUrl(link);
    if (!url) continue;

    // Deskripsi dan content:encoded sering berisi teks yang sama (mis. Antara),
    // jadi pilih salah satu untuk ringkasan; gabungkan hanya untuk ekstraksi gambar.
    const descRaw = textOf(item.description);
    const contentRaw = textOf(item["content:encoded"]);
    const summarySource = descRaw || contentRaw;
    const htmlForImage = `${descRaw} ${contentRaw}`;
    let summary = isGoogle ? "" : truncate(cleanText(summarySource), 260);
    if (summary && summary.length < 12) summary = "";

    const pubRaw =
      textOf(item.pubDate) ||
      textOf(item["dc:date"]) ||
      textOf(item.published) ||
      textOf(item.updated);
    let publishedAt = pubRaw ? new Date(pubRaw).getTime() : NaN;
    if (!Number.isFinite(publishedAt)) publishedAt = now;
    if (publishedAt > now + 6 * 3_600_000) publishedAt = now;
    if (publishedAt < now - NEWS_RETENTION_MS) continue;

    items.push({
      url,
      title,
      summary,
      source,
      category: feed.category,
      imageUrl: pickImage(item, htmlForImage),
      publishedAt,
    });
  }

  return items
    .sort((a, b) => b.publishedAt - a.publishedAt)
    .slice(0, feed.maxItems ?? 30);
}

/* ------------------------------------------------------------------ */
/* Deduplikasi judul                                                   */
/* ------------------------------------------------------------------ */

const TITLE_STOPWORDS = new Set([
  "yang", "dan", "di", "ke", "dari", "untuk", "pada", "dengan", "ini", "itu",
  "atau", "juga", "akan", "telah", "sudah", "belum", "bisa", "dapat", "tidak",
  "dalam", "oleh", "sebagai", "karena", "agar", "saat", "kini", "baru", "jadi",
  "lebih", "masih", "hanya", "para", "atas", "hingga", "mulai", "usai", "soal",
  "bagi", "kata", "ujar", "sebut", "menurut", "jelas", "resmi", "the", "of",
  "to", "in", "on", "for", "and", "with", "from", "at", "by", "as", "is",
  "are", "was", "were", "be", "will", "has", "have", "its", "after", "over",
  "amid", "says", "said", "this", "that", "than", "into", "not", "but", "or",
]);

function titleTokens(title: string): Set<string> {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !TITLE_STOPWORDS.has(w));
  return new Set(words);
}

function isSimilarTitle(a: Set<string>, b: Set<string>): boolean {
  if (a.size === 0 || b.size === 0) return false;
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  if (shared < 2) return false;
  const union = a.size + b.size - shared;
  return shared / union >= 0.64;
}

/* ------------------------------------------------------------------ */
/* Refresh & penyimpanan                                               */
/* ------------------------------------------------------------------ */

type NewsRow = {
  id: number;
  url: string;
  title: string;
  summary: string;
  source: string;
  category: string;
  image_url: string | null;
  published_at: number;
};

function mapRow(row: NewsRow): NewsItem {
  return {
    id: Number(row.id),
    url: row.url,
    title: row.title,
    summary: row.summary ?? "",
    source: row.source,
    category: (row.category in NEWS_CATEGORIES ? row.category : "nasional") as NewsCategorySlug,
    imageUrl: row.image_url ?? null,
    publishedAt: Number(row.published_at),
  };
}

async function runNewsRefresh(): Promise<NewsRefreshSummary> {
  const fetchedAt = Date.now();
  const settled = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const xml = await fetchText(feed.url, { timeoutMs: 15000 });
      return { feed, items: parseFeedXml(xml, feed) };
    }),
  );

  const perFeed: { feed: FeedConfig; items: ParsedItem[] }[] = [];
  const failedFeeds: string[] = [];
  settled.forEach((result, idx) => {
    if (result.status === "fulfilled") {
      perFeed.push(result.value);
    } else {
      failedFeeds.push(FEEDS[idx].source + "/" + FEEDS[idx].category);
      console.error(
        `[news] feed gagal (${FEEDS[idx].source}/${FEEDS[idx].category}):`,
        result.reason instanceof Error ? result.reason.message : result.reason,
      );
    }
  });

  const existingTokens: Set<string>[] = [];
  const existingUrls = new Set<string>();
  try {
    const rows = await dbAll<{ url: string; title: string }>(
      "SELECT url, title FROM news_items WHERE published_at >= ?",
      [fetchedAt - 5 * 86_400_000],
    );
    for (const row of rows) {
      existingUrls.add(row.url);
      existingTokens.push(titleTokens(row.title));
    }
  } catch (err) {
    console.error(
      "[news] gagal membaca arsip:",
      err instanceof Error ? err.message : err,
    );
  }

  const accepted: ParsedItem[] = [];
  const seenUrls = new Set<string>();
  const seenTokens: Set<string>[] = [];

  for (const { items } of perFeed) {
    for (const item of items) {
      if (seenUrls.has(item.url)) continue;
      const tokens = titleTokens(item.title);

      // URL yang sudah ada di arsip tetap dimasukkan agar judul/ringkasan/gambar
      // bisa diperbarui (upsert), tanpa dianggap duplikat judul.
      if (existingUrls.has(item.url)) {
        accepted.push(item);
        seenUrls.add(item.url);
        seenTokens.push(tokens);
        continue;
      }

      if (existingTokens.some((t) => isSimilarTitle(tokens, t))) continue;
      if (seenTokens.some((t) => isSimilarTitle(tokens, t))) continue;
      accepted.push(item);
      seenUrls.add(item.url);
      seenTokens.push(tokens);
    }
  }

  let inserted = 0;
  if (accepted.length > 0) {
    try {
      const CHUNK = 40;
      for (let i = 0; i < accepted.length; i += CHUNK) {
        const chunk = accepted.slice(i, i + CHUNK);
        await dbBatch(
          chunk.map((item) => ({
            sql: `INSERT INTO news_items
                    (url, title, summary, source, category, image_url, published_at, fetched_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                  ON CONFLICT(url) DO UPDATE SET
                    title = excluded.title,
                    summary = excluded.summary,
                    source = excluded.source,
                    category = excluded.category,
                    image_url = COALESCE(excluded.image_url, news_items.image_url),
                    published_at = excluded.published_at,
                    fetched_at = excluded.fetched_at`,
            args: [
              item.url,
              item.title,
              item.summary,
              item.source,
              item.category,
              item.imageUrl,
              item.publishedAt,
              fetchedAt,
            ],
          })),
        );
        inserted += chunk.length;
      }
      await dbBatch([
        {
          sql: "DELETE FROM news_items WHERE published_at < ?",
          args: [fetchedAt - NEWS_RETENTION_MS],
        },
      ]);
    } catch (err) {
      console.error(
        "[news] gagal menyimpan berita:",
        err instanceof Error ? err.message : err,
      );
    }
  }

  const summary: NewsRefreshSummary = {
    fetchedAt,
    feedsOk: perFeed.length,
    feedsFailed: failedFeeds.length,
    failedFeeds,
    inserted,
  };
  console.log(
    `[news] refresh: ${summary.feedsOk} feed ok, ${summary.feedsFailed} gagal, ${inserted} berita baru`,
  );
  return summary;
}

async function ensureFreshNews(force = false): Promise<NewsRefreshSummary | null> {
  try {
    const result = await cached<NewsRefreshSummary>(
      NEWS_REFRESH_KEY,
      NEWS_REFRESH_TTL,
      runNewsRefresh,
      { force },
    );
    return result.data;
  } catch (err) {
    console.error(
      "[news] refresh gagal total:",
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}

/** Dipanggil oleh /api/cron untuk memaksa refresh. */
export async function refreshNews(force = true): Promise<NewsRefreshSummary | null> {
  return ensureFreshNews(force);
}

/* ------------------------------------------------------------------ */
/* Query database                                                      */
/* ------------------------------------------------------------------ */

async function queryNews(
  categories: string[] | null,
  sinceMs: number,
  limit: number,
): Promise<NewsItem[]> {
  if (categories && categories.length > 0) {
    const placeholders = categories.map(() => "?").join(",");
    const rows = await dbAll<NewsRow>(
      `SELECT id, url, title, summary, source, category, image_url, published_at
       FROM news_items
       WHERE published_at >= ? AND category IN (${placeholders})
       ORDER BY published_at DESC
       LIMIT ?`,
      [sinceMs, ...categories, limit],
    );
    return rows.map(mapRow);
  }
  const rows = await dbAll<NewsRow>(
    `SELECT id, url, title, summary, source, category, image_url, published_at
     FROM news_items
     WHERE published_at >= ?
     ORDER BY published_at DESC
     LIMIT ?`,
    [sinceMs, limit],
  );
  return rows.map(mapRow);
}

/** Berita hari ini (sejak 00:00 WIB), terbaru lebih dulu. */
export async function getTodayNews(limit = 120): Promise<NewsItem[]> {
  await ensureFreshNews();
  try {
    return await queryNews(null, startOfWibDay(), limit);
  } catch (err) {
    console.error("[news] query hari ini gagal:", err instanceof Error ? err.message : err);
    return [];
  }
}

/** Untuk halaman kategori: utamakan hari ini, fallback 7 hari terakhir. */
export async function getCategoryNews(
  slug: NewsCategorySlug | OtherCategorySlug,
  limit = 60,
): Promise<NewsItem[]> {
  await ensureFreshNews();
  const categories =
    slug === "lainnya"
      ? ["jakarta", "tekno", "olahraga", "hiburan"]
      : [slug];
  try {
    const today = await queryNews(categories, startOfWibDay(), limit);
    if (today.length >= 8) return today;
    const week = await queryNews(categories, Date.now() - 7 * 86_400_000, limit);
    return week;
  } catch (err) {
    console.error("[news] query kategori gagal:", err instanceof Error ? err.message : err);
    return [];
  }
}

export async function searchNews(query: string, limit = 60): Promise<NewsItem[]> {
  const q = query.trim().slice(0, 80);
  if (!q) return [];
  await ensureFreshNews();
  try {
    const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    const rows = await dbAll<NewsRow>(
      `SELECT id, url, title, summary, source, category, image_url, published_at
       FROM news_items
       WHERE title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\'
       ORDER BY published_at DESC
       LIMIT ?`,
      [pattern, pattern, limit],
    );
    return rows.map(mapRow);
  } catch (err) {
    console.error("[news] pencarian gagal:", err instanceof Error ? err.message : err);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Pemilihan berita untuk beranda                                      */
/* ------------------------------------------------------------------ */

const CATEGORY_WEIGHT: Record<NewsCategorySlug, number> = {
  nasional: 6,
  jakarta: 5.5,
  ekonomi: 5,
  internasional: 3.5,
  kesehatan: 3.5,
  tekno: 3,
  olahraga: 2.5,
  hiburan: 1.5,
};

const HERO_KEYWORDS =
  /(banjir|cuaca|hujan|gempa|lalu lintas|macet|kecelakaan|rupiah|ihsg|harga|bbm|inflasi|politik|dpr|pemerintah|presiden|jakarta|timnas|uu|apbn|kpk|polri)/i;

function newsScore(item: NewsItem, nowMs: number): number {
  const hoursAgo = Math.max(0, (nowMs - item.publishedAt) / 3_600_000);
  const recency = Math.max(0, 5 - hoursAgo * 0.28);
  const weight = CATEGORY_WEIGHT[item.category] ?? 2;
  const keyword = HERO_KEYWORDS.test(item.title) ? 1.6 : 0;
  const hasImage = item.imageUrl ? 0.8 : 0;
  const hasSummary = item.summary.length >= 40 ? 0.5 : 0;
  return weight + recency + keyword + hasImage + hasSummary;
}

function pickDiverse(
  candidates: NewsItem[],
  limit: number,
  scoreFn: (item: NewsItem) => number,
): NewsItem[] {
  const sorted = [...candidates].sort((a, b) => scoreFn(b) - scoreFn(a));
  const picked: NewsItem[] = [];
  const pickedIds = new Set<number>();
  const usedCategories = new Set<string>();
  const pickedTokens: Set<string>[] = [];

  const tryPick = (item: NewsItem, requireNewCategory: boolean): boolean => {
    if (pickedIds.has(item.id)) return false;
    if (requireNewCategory && usedCategories.has(item.category)) return false;
    const tokens = titleTokens(item.title);
    if (pickedTokens.some((t) => isSimilarTitle(tokens, t))) return false;
    picked.push(item);
    pickedIds.add(item.id);
    usedCategories.add(item.category);
    pickedTokens.push(tokens);
    return true;
  };

  for (const item of sorted) {
    if (picked.length >= limit) break;
    tryPick(item, true);
  }
  if (picked.length < limit) {
    for (const item of sorted) {
      if (picked.length >= limit) break;
      tryPick(item, false);
    }
  }
  return picked;
}

const GENERIC_SINGLE_TOPIC_WORDS = new Set([
  "harga", "kabar", "berita", "hasil", "data", "kasus", "pihak", "daerah",
  "kota", "pusat", "minggu", "bulan", "pekan", "pagi", "siang", "malam",
  "tahun", "hari", "warga", "orang", "juta", "miliar", "persen", "ribu",
  "baru", "resmi", "minta", "bikin", "buat", "jadi", "lebih", "mulai",
  "air", "jalan", "mati", "suara", "negara", "desa", "ktt", "kabupaten",
  "provinsi", "kecamatan", "kelurahan", "rw", "rt", "unit", "program",
]);

const TOPIC_STOPWORDS = new Set([
  ...TITLE_STOPWORDS,
  "yang", "dan", "di", "ke", "dari", "untuk", "pada", "dengan", "ini", "itu",
  "atau", "juga", "akan", "telah", "sudah", "belum", "bisa", "dapat", "tidak",
  "bukan", "dalam", "oleh", "sebagai", "karena", "agar", "saat", "kini",
  "tahun", "hari", "baru", "jadi", "lebih", "masih", "hanya", "para", "atas",
  "hingga", "mulai", "usai", "soal", "bagi", "kami", "kita", "mereka", "ia",
  "dia", "anda", "saya", "kata", "ujar", "sebut", "menurut", "jelas", "imbuh",
  "tutur", "ungkap", "bilang", "resmi", "minta", "bikin", "buat", "seorang",
  "dua", "tiga", "empat", "lima", "juta", "miliar", "persen", "orang", "warga",
  "pemerintah", "indonesia", "jakarta", "nasional", "internasional", "ekonomi",
  "kesehatan", "olahraga", "hiburan", "teknologi", "tekno", "video", "foto",
  "berikut", "begini", "cara", "dampak", "habis", "jelang", "respons",
  "tanggapi", "bantah", "akui", "sejumlah", "beberapa", "banyak", "seluruh",
  "semua", "tiap", "setiap", "antara", "secara", "langsung", "kembali", "lagi",
  "tengah", "sedang", "bakal", "harus", "perlu", "wajib", "bisa", "akan",
  "ada", "siapkan", "siap", "pakai", "momen", "pastikan", "wilayah", "kamis",
  "jumat", "sabtu", "minggu", "senin", "selasa", "rabu", "desember", "januari",
  "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september",
  "oktober", "november", "pukul", "wib", "wita", "wit", "apakah", "siapa",
  "mana", "kapan", "kenapa", "bagaimana", "mengapa", "apa", "saja", "cukup",
  "sangat", "terlalu", "amat", "kurang", "hampir", "hendak", "mau", "boleh",
  "mampu", "mesti", "jangan", "tak", "nggak", "gak", "biar", "supaya", "sejak",
  "sampai", "selama", "sepanjang", "berbagai", "sedikit", "masing", "kaum",
  "oknum", "terkait", "diduga", "terjadi", "ingin", "makin", "paling", "capai",
  "main", "tonton", "simak", "cek", "intip", "fakta", "deretan", "daftar",
  "lucu", "unik", "viral", "heboh", "ramai", "buka", "dunia", "bawa", "gelar",
  "terima", "raih", "turun", "naik", "ungkap", "ungkapnya", "sebutnya",
  "the", "of", "to", "in", "on", "for", "and", "with", "from", "at", "by",
  "as", "is", "are", "was", "were", "be", "will", "has", "have", "its",
  "after", "over", "amid", "says", "said", "new", "what", "how", "why", "who",
  "this", "that", "than", "into", "out", "up", "down", "not", "but", "or",
  "an", "a", "his", "her", "their", "they", "you", "your", "we", "our",
  "can", "could", "may", "might", "must", "should", "about", "more", "most",
]);

const TOPIC_DISPLAY_MAP: Record<string, string> = {
  bbm: "BBM",
  dpr: "DPR",
  ruu: "RUU",
  kai: "KAI",
  pln: "PLN",
  ihsg: "IHSG",
  polri: "Polri",
  tni: "TNI",
  bmkg: "BMKG",
  pssi: "PSSI",
  fifa: "FIFA",
  umkm: "UMKM",
  apbn: "APBN",
  bumn: "BUMN",
  kpk: "KPK",
  dki: "DKI",
  ktt: "KTT",
  rupiah: "Rupiah",
  ojol: "Ojol",
  timnas: "Timnas",
  garuda: "Garuda",
  persib: "Persib",
  persija: "Persija",
};

function formatTopic(term: string): string {
  return term
    .split(" ")
    .map((w) => TOPIC_DISPLAY_MAP[w] ?? w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

type TopicAccumulator = {
  term: string;
  isBigram: boolean;
  docs: Set<number>;
  sources: Set<string>;
};

function computeTrendingTopics(items: NewsItem[], limit: number): TrendingTopic[] {
  const acc = new Map<string, TopicAccumulator>();
  const tokenized: string[][] = [];

  items.forEach((item, idx) => {
    const rawTokens = item.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    const content = rawTokens.filter(
      (w) => w.length >= 3 && !TOPIC_STOPWORDS.has(w) && !/^\d+$/.test(w),
    );
    tokenized.push(content);

    const add = (term: string, isBigram: boolean) => {
      const entry = acc.get(term) ?? {
        term,
        isBigram,
        docs: new Set<number>(),
        sources: new Set<string>(),
      };
      entry.docs.add(idx);
      entry.sources.add(item.source);
      acc.set(term, entry);
    };

    for (const w of content) {
      if (!GENERIC_SINGLE_TOPIC_WORDS.has(w)) add(w, false);
    }
    for (let i = 0; i < content.length - 1; i++) {
      add(`${content[i]} ${content[i + 1]}`, true);
    }
  });

  const candidates = [...acc.values()]
    .filter((c) => c.docs.size >= 2)
    .map((c) => ({
      ...c,
      score: c.docs.size * 2 + c.sources.size * 1.2 + (c.isBigram ? 1.5 : 0),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.docs.size !== a.docs.size) return b.docs.size - a.docs.size;
      return b.term.length - a.term.length;
    });

  const chosen: { tokens: Set<string>; topic: TrendingTopic }[] = [];

  for (const cand of candidates) {
    if (chosen.length >= limit) break;
    const tokens = new Set(cand.term.split(" "));
    const overlaps = chosen.some((c) => {
      for (const t of tokens) if (c.tokens.has(t)) return true;
      return false;
    });
    if (overlaps) continue;

    let imageUrl: string | null = null;
    let latestPublishedAt = 0;
    for (const idx of cand.docs) {
      const doc = items[idx];
      if (!latestPublishedAt || doc.publishedAt > latestPublishedAt) {
        latestPublishedAt = doc.publishedAt;
      }
      if (!imageUrl && doc.imageUrl) imageUrl = doc.imageUrl;
    }

    chosen.push({
      tokens,
      topic: {
        topic: formatTopic(cand.term),
        query: cand.term,
        count: cand.docs.size,
        sourceCount: cand.sources.size,
        imageUrl,
        latestPublishedAt,
      },
    });
  }

  return chosen.map((c) => c.topic);
}

async function buildHomeNews(): Promise<HomeNews> {
  await ensureFreshNews();
  const nowMs = Date.now();
  const todayStart = startOfWibDay(nowMs);

  let today: NewsItem[] = [];
  try {
    today = await queryNews(null, todayStart, 300);
  } catch (err) {
    console.error("[news] gagal memuat berita hari ini:", err instanceof Error ? err.message : err);
  }

  let pool = today;
  if (today.length < 15) {
    try {
      const wider = await queryNews(null, todayStart - 86_400_000, 300);
      const seen = new Set(today.map((i) => i.id));
      pool = [...today, ...wider.filter((i) => !seen.has(i.id))];
    } catch {
      // tetap pakai today
    }
  }

  // Utamakan berita bergambar untuk kartu visual di beranda; jika stok
  // berita bergambar sedikit, baru pakai seluruh pool (dengan fallback visual).
  const withImage = pool.filter((i) => Boolean(i.imageUrl));
  const displayPool = withImage.length >= 12 ? withImage : pool;

  const heroCandidates = displayPool.length >= 5 ? displayPool : pool;
  const hero = pickDiverse(heroCandidates, 5, (i) => newsScore(i, nowMs));
  const heroIds = new Set(hero.map((i) => i.id));

  const latest = displayPool.filter((i) => !heroIds.has(i.id)).slice(0, 4);
  const latestIds = new Set(latest.map((i) => i.id));

  const featuredCandidates = displayPool.filter(
    (i) => !heroIds.has(i.id) && !latestIds.has(i.id),
  );
  const featured = pickDiverse(featuredCandidates, 4, (i) => {
    const hoursAgo = Math.max(0, (nowMs - i.publishedAt) / 3_600_000);
    const fresh = Math.max(0, 4 - hoursAgo * 0.22);
    return CATEGORY_WEIGHT[i.category] + fresh + (HERO_KEYWORDS.test(i.title) ? 0.8 : 0);
  });

  const topicSource = today.length >= 10 ? today : pool;
  const topics = computeTrendingTopics(topicSource, 5);

  return {
    hero,
    latest,
    featured,
    topics,
    todayCount: today.length,
    generatedAt: nowMs,
  };
}

/** Satu perhitungan per request (dibagi oleh widget beranda via React cache). */
export const getHomeNews = cache(buildHomeNews);

/** Ringkasan untuk debugging / cron. */
export async function getNewsCountToday(): Promise<number> {
  try {
    const rows = await dbAll<{ n: number }>(
      "SELECT COUNT(*) AS n FROM news_items WHERE published_at >= ?",
      [startOfWibDay()],
    );
    return Number(rows[0]?.n ?? 0);
  } catch {
    return 0;
  }
}

export function formatNewsDateLabel(ms: number): string {
  return wibDateKey(ms);
}
