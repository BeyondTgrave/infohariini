import { Clock3 } from "lucide-react";
import { NEWS_CATEGORIES } from "@/lib/constants";
import type { NewsItem } from "@/lib/news";
import { formatRelativeTimeId } from "@/lib/time";
import { contrastText } from "@/lib/utils";
import { NewsThumb } from "./news-visual";

export function NewsCard({
  item,
  priority = false,
  showSummary = false,
}: {
  item: NewsItem;
  priority?: boolean;
  showSummary?: boolean;
}) {
  const meta = NEWS_CATEGORIES[item.category] ?? NEWS_CATEGORIES.nasional;
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-night-850/70 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-night-800/80"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/5 bg-night-800">
        <NewsThumb
          imageUrl={item.imageUrl}
          title={item.title}
          category={item.category}
          priority={priority}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <span
          className="absolute bottom-2 left-2 rounded-md px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide shadow-lg"
          style={{
            backgroundColor: meta.color,
            color: contrastText(meta.color),
          }}
        >
          {meta.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="line-clamp-2 text-[14.5px] font-bold leading-snug tracking-[-0.005em] text-slate-50 transition-colors group-hover:text-brand-300 sm:text-[15px]">
          {item.title}
        </h3>
        {showSummary && item.summary && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
            {item.summary}
          </p>
        )}
        <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-slate-400">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/10 text-[9px] font-bold text-slate-200">
            {item.source.charAt(0)}
          </span>
          <span className="truncate font-medium text-slate-300">
            {item.source}
          </span>
          <span className="text-slate-600">•</span>
          <span
            className="inline-flex shrink-0 items-center gap-1"
            suppressHydrationWarning
          >
            <Clock3 className="h-3 w-3" />
            {formatRelativeTimeId(item.publishedAt)}
          </span>
        </div>
      </div>
    </a>
  );
}
