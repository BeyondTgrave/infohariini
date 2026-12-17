import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { NEWS_CATEGORIES } from "@/lib/constants";
import type { NewsItem } from "@/lib/news";
import { formatRelativeTimeId } from "@/lib/time";
import { NewsThumb } from "./news-visual";

export function LatestNews({ items }: { items: NewsItem[] }) {
  return (
    <section
      aria-label="Berita terbaru"
      className="card-surface flex h-full flex-col p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-[-0.01em] text-slate-50">
          <Zap className="h-[18px] w-[18px] fill-amber-400 text-amber-400" />
          Berita Terbaru
        </h2>
        <Link href="/berita" className="link-more">
          Lihat Semua
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
          <p className="text-sm font-medium text-slate-300">
            Belum ada berita baru
          </p>
          <p className="text-xs leading-relaxed text-slate-500">
            Berita hari ini akan muncul setelah pembaruan otomatis.
          </p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-1 flex-col justify-between gap-3.5">
          {items.map((item) => {
            const meta = NEWS_CATEGORIES[item.category] ?? NEWS_CATEGORIES.nasional;
            return (
              <li key={item.id} className="min-w-0">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex gap-3.5"
                >
                  <span className="relative h-[68px] w-[92px] shrink-0 overflow-hidden rounded-xl border border-white/5 bg-night-800">
                    <NewsThumb
                      imageUrl={item.imageUrl}
                      title={item.title}
                      category={item.category}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      compactFallback
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className="text-[11px] font-bold uppercase tracking-wide"
                      style={{ color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <h3 className="mt-0.5 line-clamp-2 text-[13.5px] font-semibold leading-snug text-slate-100 transition-colors group-hover:text-brand-300">
                      {item.title}
                    </h3>
                    <span className="mt-auto pt-1.5 text-[11px] text-slate-400">
                      {formatRelativeTimeId(item.publishedAt)}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        href="/berita"
        className="mt-4 hidden items-center justify-center gap-1.5 rounded-xl border border-white/[0.07] py-2 text-[11px] font-semibold text-slate-400 transition hover:border-white/15 hover:text-slate-200 sm:flex lg:hidden"
      >
        Lihat semua berita hari ini <ArrowRight className="h-3 w-3" />
      </Link>
    </section>
  );
}
