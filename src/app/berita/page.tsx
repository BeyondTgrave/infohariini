import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Newspaper } from "lucide-react";
import { CategoryChips } from "@/components/category-chips";
import { NewsCard } from "@/components/news-card";
import {
  CATEGORY_PAGES,
  CATEGORY_PAGE_SLUGS,
  type NewsCategorySlug,
  type OtherCategorySlug,
} from "@/lib/constants";
import { getTodayNews } from "@/lib/news";
import { formatWibDateLong, nowMs } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita Hari Ini",
  description:
    "Kumpulan berita terbaru hari ini dari media nasional: nasional, Jakarta, ekonomi, kesehatan, internasional, teknologi, olahraga, dan hiburan.",
};

const LAINNYA_CATEGORIES: NewsCategorySlug[] = [
  "jakarta",
  "tekno",
  "olahraga",
  "hiburan",
];

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string | string[] }>;
}) {
  const sp = await searchParams;
  const rawParam = Array.isArray(sp.kategori) ? sp.kategori[0] : sp.kategori;
  const aktif =
    rawParam && (CATEGORY_PAGE_SLUGS as string[]).includes(rawParam)
      ? (rawParam as NewsCategorySlug | OtherCategorySlug)
      : undefined;

  const all = await getTodayNews(150);
  const items = aktif
    ? all.filter((item) =>
        aktif === "lainnya"
          ? LAINNYA_CATEGORIES.includes(item.category)
          : item.category === aktif,
      )
    : all;
  const meta = aktif ? CATEGORY_PAGES[aktif] : null;
  const now = nowMs();

  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-6 pt-5 md:px-6 lg:space-y-7 lg:px-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-brand-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Beranda
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
              {meta ? `Berita ${meta.label} Hari Ini` : "Berita Hari Ini"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
              {meta
                ? meta.description
                : "Kumpulan berita terbaru hari ini dari media nasional, dihimpun otomatis dan diperbarui setiap 10 menit."}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-night-850/70 px-3 py-1.5 text-slate-300">
              <CalendarDays className="h-3.5 w-3.5 text-brand-400" />
              {formatWibDateLong(now)}
            </span>
            <span className="rounded-full border border-white/10 bg-night-850/70 px-3 py-1.5 font-semibold text-slate-200">
              {items.length} berita
            </span>
          </div>
        </div>
      </div>

      <CategoryChips mode="query" activeSlug={aktif} />

      {items.length === 0 ? (
        <div className="card-surface flex min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04] text-slate-400">
            <Newspaper className="h-7 w-7" />
          </span>
          <h2 className="text-base font-bold text-slate-100">
            {meta
              ? `Belum ada berita ${meta.label} hari ini`
              : "Belum ada berita hari ini"}
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            {meta
              ? "Coba lihat berita 7 hari terakhir di halaman kategori, atau kembali ke semua berita hari ini."
              : "Berita dari media nasional akan muncul di sini setelah pembaruan otomatis berikutnya."}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-4">
            {aktif && (
              <Link
                href={`/kategori/${aktif}`}
                className="link-more"
              >
                Berita {meta?.label} 7 hari terakhir{" "}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link href="/berita" className="link-more">
              Semua berita hari ini <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item, index) => (
            <NewsCard key={item.id} item={item} priority={index < 2} />
          ))}
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-slate-500">
        Seluruh judul, gambar, dan isi berita adalah milik media sumber
        masing-masing. Klik kartu berita untuk membaca artikel lengkap di situs
        aslinya. Hanya berita yang terbit hari ini (WIB) yang ditampilkan di
        halaman ini.
      </p>
    </div>
  );
}
