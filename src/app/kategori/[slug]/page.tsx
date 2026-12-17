import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Newspaper } from "lucide-react";
import { CategoryChips } from "@/components/category-chips";
import { NewsCard } from "@/components/news-card";
import {
  CATEGORY_PAGES,
  CATEGORY_PAGE_SLUGS,
  type NewsCategorySlug,
  type OtherCategorySlug,
} from "@/lib/constants";
import { getCategoryNews } from "@/lib/news";
import { formatWibDateLong, formatWibTime, nowMs, startOfWibDay } from "@/lib/time";
import { contrastText, darkenHex } from "@/lib/utils";

export const dynamic = "force-dynamic";

type CategorySlug = NewsCategorySlug | OtherCategorySlug;

function resolveMeta(slug: string) {
  if (!(CATEGORY_PAGE_SLUGS as string[]).includes(slug)) return null;
  return CATEGORY_PAGES[slug as CategorySlug];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = resolveMeta(slug);
  if (!meta) return { title: "Kategori tidak ditemukan" };
  return {
    title: `${meta.label} Hari Ini`,
    description: meta.description,
  };
}

export default async function KategoriPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = resolveMeta(slug);
  if (!meta) notFound();

  const items = await getCategoryNews(slug as CategorySlug, 60);
  const Icon = meta.icon;
  const now = nowMs();
  const todayStart = startOfWibDay(now);
  const allToday = items.length > 0 && items.every((item) => item.publishedAt >= todayStart);
  const latestPublished = items[0]?.publishedAt ?? null;

  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:space-y-7 lg:px-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-brand-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Beranda
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <span
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl shadow-[0_18px_36px_-18px_var(--glow)]"
            style={{
              background: `linear-gradient(140deg, ${meta.color} 0%, ${darkenHex(meta.color, 0.6)} 100%)`,
              color: contrastText(meta.color),
              "--glow": meta.color,
            } as CSSProperties}
          >
            <Icon className="h-7 w-7" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
              {meta.label}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
              {meta.description}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-1 rounded-xl border border-white/[0.07] bg-night-850/60 px-3.5 py-2.5 text-[11px] text-slate-400 sm:items-end">
            <span>
              <strong className="font-semibold text-slate-100">
                {items.length}
              </strong>{" "}
              berita
            </span>
            <span>
              {allToday ? "Terbit hari ini" : "7 hari terakhir"} ·{" "}
              {formatWibDateLong(now)}
            </span>
          </div>
        </div>
      </div>

      <CategoryChips mode="path" activeSlug={slug} />

      {items.length === 0 ? (
        <div className="card-surface flex min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04] text-slate-400">
            <Newspaper className="h-7 w-7" />
          </span>
          <h2 className="text-base font-bold text-slate-100">
            Belum ada berita untuk kategori ini
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-slate-400">
            Berita dari media untuk kategori {meta.label} akan muncul setelah
            pembaruan otomatis berikutnya.
          </p>
          <Link href="/berita" className="link-more mt-1">
            Lihat semua berita hari ini <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item, index) => (
            <NewsCard key={item.id} item={item} priority={index < 2} />
          ))}
        </div>
      )}

      {!allToday && items.length > 0 && (
        <p className="text-[11px] leading-relaxed text-slate-500">
          Berita hari ini untuk kategori {meta.label} masih sedikit, sehingga
          ditampilkan juga berita dari 7 hari terakhir. Berita terbaru:{" "}
          {latestPublished ? formatWibTime(latestPublished) : "—"}.
        </p>
      )}
    </div>
  );
}
