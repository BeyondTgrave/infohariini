import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import { getHomeNews } from "@/lib/news";
import { NewsCard } from "./news-card";

export async function FeaturedNews() {
  const news = await getHomeNews().catch(() => null);
  const items = news?.featured ?? [];

  return (
    <section aria-label="Berita pilihan hari ini">
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="section-title">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[#3b9bff] to-[#1b5fd6] shadow-[0_8px_20px_-10px_rgba(47,139,245,0.9)]">
            <Newspaper className="h-4 w-4 text-white" strokeWidth={2.2} />
          </span>
          Berita Pilihan Hari Ini
        </h2>
        <Link href="/berita" className="link-more">
          Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="card-surface flex min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="text-sm font-semibold text-slate-200">
            Belum ada berita pilihan
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-slate-400">
            Berita pilihan akan tersusun otomatis dari kategori berbeda setelah
            pembaruan berikutnya.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item, idx) => (
            <NewsCard key={item.id} item={item} priority={idx === 0} />
          ))}
        </div>
      )}
    </section>
  );
}
