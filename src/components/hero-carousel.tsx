"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Newspaper,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { NEWS_CATEGORIES } from "@/lib/constants";
import { formatRelativeTimeId } from "@/lib/time";
import { cn, contrastText } from "@/lib/utils";
import type { NewsItem } from "@/lib/news";
import { SafeImage } from "./safe-image";
import { CategoryVisual } from "./news-visual";

const AUTO_ADVANCE_MS = 7000;

export function HeroCarousel({ items }: { items: NewsItem[] }) {
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [count, paused]);

  if (count === 0) {
    return (
      <div className="flex h-full min-h-[430px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-night-850 p-8 text-center sm:min-h-[470px] lg:min-h-[520px]">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04] text-slate-400">
          <Newspaper className="h-7 w-7" />
        </span>
        <p className="text-base font-semibold text-slate-200">
          Belum ada berita utama hari ini
        </p>
        <p className="max-w-xs text-xs leading-relaxed text-slate-400">
          Berita dari media nasional akan muncul di sini setelah pembaruan
          otomatis berikutnya.
        </p>
        <Link href="/berita" className="link-more mt-1">
          Lihat arsip berita <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Berita utama hari ini"
      className="group relative h-full min-h-[430px] overflow-hidden rounded-2xl border border-white/10 bg-night-850 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] sm:min-h-[470px] lg:min-h-[520px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(event) => {
        touchX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const dx = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 44) go(safeIndex + (dx < 0 ? 1 : -1));
      }}
    >
      {items.map((item, i) => {
        const meta = NEWS_CATEGORIES[item.category] ?? NEWS_CATEGORIES.nasional;
        const active = i === safeIndex;
        return (
          <article
            key={item.id}
            aria-hidden={!active}
            aria-roledescription="slide"
            aria-label={`${i + 1} dari ${count}`}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out",
              active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
            )}
          >
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={active ? 0 : -1}
              aria-label={`${item.title} — ${item.source}`}
              className="absolute inset-0 block"
            >
              {item.imageUrl ? (
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  priority={i === 0}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[9000ms] ease-out group-hover:scale-[1.03]"
                  fallback={
                    <CategoryVisual
                      category={item.category}
                      className="absolute inset-0 h-full w-full"
                    />
                  }
                />
              ) : (
                <CategoryVisual
                  category={item.category}
                  className="absolute inset-0 h-full w-full"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#030914] via-[#030914]/75 to-[#030914]/5" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#030914]/65 via-transparent to-transparent" />

              <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6">
                <span
                  className="inline-flex items-center rounded-md px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider shadow-lg"
                  style={{
                    backgroundColor: meta.color,
                    color: contrastText(meta.color),
                  }}
                >
                  {meta.label}
                </span>
                {count > 1 && (
                  <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[11px] font-semibold text-white/80 backdrop-blur-sm">
                    {i + 1} / {count}
                  </span>
                )}
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <h2 className="line-clamp-3 max-w-[95%] text-balance text-[22px] font-extrabold leading-[1.16] tracking-[-0.015em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:text-[28px] lg:text-[32px]">
                  {item.title}
                </h2>
                {item.summary && (
                  <p className="mt-2.5 line-clamp-2 max-w-[92%] text-[13px] leading-relaxed text-slate-200/85 sm:text-sm">
                    {item.summary}
                  </p>
                )}
                <div className="mt-4 flex items-center gap-2.5 pr-24 text-xs text-slate-300 sm:mt-5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-[11px] font-bold text-white">
                    {item.source.charAt(0)}
                  </span>
                  <span className="truncate font-semibold text-slate-100">
                    {item.source}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 text-slate-300/90"
                    suppressHydrationWarning
                  >
                    <Clock3 className="h-3 w-3" />
                    {formatRelativeTimeId(item.publishedAt)}
                  </span>
                </div>
              </div>
            </a>
          </article>
        );
      })}

      {count > 1 && (
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 sm:bottom-7 sm:right-7">
          <div className="mr-1 hidden items-center gap-1.5 sm:flex">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Tampilkan berita utama ${i + 1}: ${item.title}`}
                aria-current={i === safeIndex ? "true" : undefined}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === safeIndex
                    ? "w-5 bg-brand-400"
                    : "w-1.5 bg-white/40 hover:bg-white/70",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(safeIndex - 1)}
            aria-label="Berita utama sebelumnya"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-[#071120]/70 text-white backdrop-blur-md transition hover:bg-white/15"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(safeIndex + 1)}
            aria-label="Berita utama berikutnya"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-[#071120]/70 text-white backdrop-blur-md transition hover:bg-white/15"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
