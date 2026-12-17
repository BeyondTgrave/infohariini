import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Flame, Search } from "lucide-react";
import { NewsCard } from "@/components/news-card";
import { getHomeNews, searchNews, type TrendingTopic } from "@/lib/news";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const raw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (raw ?? "").trim().slice(0, 80);
  return {
    title: q ? `Cari: ${q}` : "Cari Berita",
    description:
      "Cari berita dari arsip InfoHariIni berdasarkan judul, topik, atau kata kunci.",
    robots: { index: false, follow: false },
  };
}

function TopicChips({ topics }: { topics: TrendingTopic[] }) {
  if (topics.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-medium text-slate-500">
        Topik hangat:
      </span>
      {topics.map((topic) => (
        <Link
          key={topic.topic}
          href={`/cari?q=${encodeURIComponent(topic.query)}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-night-850/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-brand-400/40 hover:text-white"
        >
          <Flame className="h-3 w-3 text-orange-400" />
          {topic.topic}
          <span className="text-[10px] text-slate-500">{topic.count}</span>
        </Link>
      ))}
    </div>
  );
}

export default async function CariPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (raw ?? "").trim().slice(0, 80);

  const [results, news] = await Promise.all([
    q ? searchNews(q, 80) : Promise.resolve([]),
    getHomeNews().catch(() => null),
  ]);
  const topics = news?.topics ?? [];

  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:space-y-7 lg:px-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-brand-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Beranda
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
          {q ? (
            <>
              Hasil untuk{" "}
              <span className="text-brand-300">“{q}”</span>
            </>
          ) : (
            "Cari Berita"
          )}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
          {q
            ? `Ditemukan ${results.length} berita dari arsip 30 hari terakhir, diurutkan dari yang terbaru.`
            : "Telusuri judul dan ringkasan berita dari arsip 30 hari terakhir. Pencarian tidak membedakan huruf besar-kecil."}
        </p>
      </div>

      <form
        action="/cari"
        method="get"
        role="search"
        className="relative max-w-2xl"
      >
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Cari berita, topik, atau kata kunci..."
          aria-label="Cari berita"
          autoComplete="off"
          className="h-14 w-full rounded-2xl border border-white/10 bg-night-850/80 pl-14 pr-28 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-brand-400/60 focus:bg-night-850 focus:ring-2 focus:ring-brand-500/20"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-xl bg-gradient-to-r from-[#3b9bff] to-[#1b5fd6] px-5 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(47,139,245,0.95)] transition hover:brightness-110"
        >
          Cari
        </button>
      </form>

      <TopicChips topics={topics} />

      {!q ? (
        <div className="card-surface flex min-h-[240px] flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/10 text-brand-300">
            <Search className="h-7 w-7" />
          </span>
          <h2 className="text-base font-bold text-slate-100">
            Mulai pencarian
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            Ketik kata kunci di atas, misalnya &ldquo;banjir&rdquo;,
            &ldquo;rupiah&rdquo;, atau &ldquo;timnas&rdquo;. Anda juga bisa
            memilih salah satu topik hangat di atas.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="card-surface flex min-h-[240px] flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04] text-slate-400">
            <Search className="h-7 w-7" />
          </span>
          <h2 className="text-base font-bold text-slate-100">
            Tidak ada berita yang cocok dengan “{q}”
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            Coba kata kunci yang lebih pendek atau lebih umum, periksa ejaan,
            atau telusuri topik hangat. Pencarian hanya mencakup judul dan
            ringkasan berita dari 30 hari terakhir.
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-4">
            <Link href="/berita" className="link-more">
              Lihat berita hari ini <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/" className="link-more">
              Kembali ke beranda <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((item, index) => (
            <NewsCard
              key={item.id}
              item={item}
              priority={index < 2}
              showSummary
            />
          ))}
        </div>
      )}
    </div>
  );
}
