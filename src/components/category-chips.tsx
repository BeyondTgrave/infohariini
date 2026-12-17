import Link from "next/link";
import {
  CATEGORY_PAGES,
  type NewsCategorySlug,
  type OtherCategorySlug,
} from "@/lib/constants";
import { cn, contrastText } from "@/lib/utils";

const ORDER: (NewsCategorySlug | OtherCategorySlug)[] = [
  "nasional",
  "jakarta",
  "ekonomi",
  "kesehatan",
  "internasional",
  "tekno",
  "olahraga",
  "hiburan",
  "lainnya",
];

/** Daftar chip kategori untuk halaman kategori (/kategori/...) atau /berita?kategori=... */
export function CategoryChips({
  activeSlug,
  mode,
}: {
  activeSlug?: string;
  mode: "path" | "query";
}) {
  return (
    <nav
      aria-label="Filter kategori berita"
      className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
    >
      {mode === "query" && (
        <Link
          href="/berita"
          aria-current={!activeSlug ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
            !activeSlug
              ? "border-brand-400/50 bg-brand-500/20 text-brand-200"
              : "border-white/10 bg-night-850/60 text-slate-300 hover:border-white/20 hover:text-white",
          )}
        >
          Semua
        </Link>
      )}
      {ORDER.map((slug) => {
        const meta = CATEGORY_PAGES[slug];
        const active = activeSlug === slug;
        const href =
          mode === "query" ? `/berita?kategori=${slug}` : `/kategori/${slug}`;
        return (
          <Link
            key={slug}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              active
                ? "border-transparent"
                : "border-white/10 bg-night-850/60 text-slate-300 hover:border-white/20 hover:text-white",
            )}
            style={
              active
                ? {
                    backgroundColor: meta.color,
                    color: contrastText(meta.color),
                  }
                : undefined
            }
          >
            {!active && (
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
            )}
            {meta.label}
          </Link>
        );
      })}
    </nav>
  );
}
