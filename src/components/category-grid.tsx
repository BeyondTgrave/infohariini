import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { HOME_CATEGORIES } from "@/lib/constants";
import { contrastText, darkenHex } from "@/lib/utils";
import type { CSSProperties } from "react";

export function CategoryGrid() {
  return (
    <section aria-label="Kategori berita">
      <h2 className="section-title mb-3.5">
        <LayoutGrid className="h-[18px] w-[18px] text-brand-400" />
        Kategori Berita
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {HOME_CATEGORIES.map((category) => {
          const Icon = category.icon;
          const style = {
            background: `linear-gradient(140deg, ${category.color} 0%, ${darkenHex(category.color, 0.62)} 100%)`,
            boxShadow: `0 14px 30px -16px ${category.color}`,
            "--icon-color": contrastText(category.color),
          } as CSSProperties;
          return (
            <Link
              key={category.slug}
              href={category.href}
              className="group flex flex-col items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-night-850/70 px-3 py-5 text-center transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-night-800/90"
            >
              <span
                className="grid h-[52px] w-[52px] place-items-center rounded-2xl transition duration-200 group-hover:scale-105"
                style={style}
              >
                <Icon
                  className="h-6 w-6"
                  style={{ color: "var(--icon-color)" }}
                  strokeWidth={2}
                />
              </span>
              <span className="text-sm font-semibold text-slate-50">
                {category.label}
              </span>
              <span className="hidden text-[11px] leading-snug text-slate-400 sm:block">
                {category.description}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
