import Link from "next/link";
import { Flame, TrendingUp } from "lucide-react";
import { getHomeNews } from "@/lib/news";
import { cn } from "@/lib/utils";
import { SafeImage } from "./safe-image";

function rankClass(index: number): string {
  if (index === 0) return "bg-red-500 text-white shadow-[0_6px_16px_-8px_rgba(239,68,68,0.9)]";
  if (index === 1) return "bg-orange-500 text-white shadow-[0_6px_16px_-8px_rgba(249,115,22,0.9)]";
  if (index === 2) return "bg-amber-400 text-[#1f1300] shadow-[0_6px_16px_-8px_rgba(251,191,36,0.9)]";
  return "bg-night-700 text-slate-300";
}

export async function TrendingTopics() {
  const news = await getHomeNews().catch(() => null);
  const topics = news?.topics ?? [];

  return (
    <aside
      aria-label="Topik hangat hari ini"
      className="card-surface flex h-full flex-col p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="section-title">
          <Flame className="h-[18px] w-[18px] fill-orange-500 text-orange-500" />
          Topik Hangat
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
          <TrendingUp className="h-3 w-3" /> Hari ini
        </span>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
        Topik yang paling sering diberitakan media hari ini.
      </p>

      {topics.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <p className="text-sm font-medium text-slate-300">
            Belum cukup data untuk topik hangat
          </p>
          <p className="mt-1 max-w-[220px] text-xs leading-relaxed text-slate-500">
            Topik muncul setelah ada beberapa berita dengan kata kunci yang
            sama.
          </p>
        </div>
      ) : (
        <ol className="mt-3 flex flex-1 flex-col divide-y divide-white/[0.05]">
          {topics.map((topic, index) => (
            <li key={topic.topic}>
              <Link
                href={`/cari?q=${encodeURIComponent(topic.query)}`}
                className="group flex items-center gap-3 py-2.5"
              >
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold",
                    rankClass(index),
                  )}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-slate-100 transition-colors group-hover:text-brand-300">
                    {topic.topic}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">
                    {topic.count} artikel · {topic.sourceCount} sumber
                  </span>
                </span>
                <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-white/5 bg-night-800">
                  <SafeImage
                    src={topic.imageUrl}
                    alt=""
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    fallback={
                      <span className="grid h-full w-full place-items-center bg-gradient-to-br from-night-700 to-night-900 text-brand-400/70">
                        <TrendingUp className="h-4 w-4" />
                      </span>
                    }
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      <p className="mt-2 text-[10.5px] leading-snug text-slate-500">
        Dihitung otomatis dari frekuensi topik di judul berita hari ini — bukan
        jumlah pembaca. Klik topik untuk melihat berita terkait.
      </p>
    </aside>
  );
}
