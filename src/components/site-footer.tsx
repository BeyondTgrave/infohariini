import Link from "next/link";
import { Newspaper, RefreshCw, Smartphone } from "lucide-react";
import { SITE } from "@/lib/constants";

const VALUE_PROPS = [
  {
    icon: Newspaper,
    title: "Berita Terkini",
    subtitle: "Diperbarui setiap 10 menit",
  },
  {
    icon: Smartphone,
    title: "Mudah Diakses",
    subtitle: "Ringan di HP & desktop",
  },
  {
    icon: RefreshCw,
    title: "Selalu Update",
    subtitle: "Cuaca, lalu lintas, berita",
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-white/[0.06] bg-[#050c18]/80">
      <div className="mx-auto grid w-full max-w-[1320px] gap-8 px-4 py-9 md:grid-cols-[1.1fr_1.7fr_1.2fr] md:items-center md:px-6 lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#3b9bff] to-[#1b5fd6]">
              <Newspaper className="h-5 w-5 text-white" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-xl font-extrabold tracking-[-0.02em] text-white">
                InfoHari<span className="text-brand-400">Ini</span>
              </span>
              <span className="mt-1 text-[10.5px] font-medium text-slate-400">
                {SITE.tagline}
              </span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
            Dasbor informasi harian pribadi untuk Jakarta: berita, cuaca,
            kualitas udara, lalu lintas, dan gempa dalam satu layar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {VALUE_PROPS.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-slate-200">
                <item.icon className="h-[18px] w-[18px]" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-100">
                  {item.title}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="md:text-right">
          <p className="text-base font-semibold italic leading-snug text-slate-100 sm:text-lg">
            &ldquo;{SITE.quote}&rdquo;
          </p>
          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
            Sumber data: BMKG · Open-Meteo · TomTom · OpenStreetMap · media
            pemberitaan nasional.
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.05]">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-1.5 px-4 py-4 text-[11px] leading-relaxed text-slate-500 sm:flex-row sm:items-center sm:justify-between md:px-6 lg:px-8">
          <span>
            © {new Date().getFullYear()} InfoHariIni · Proyek dasbor pribadi,
            bukan situs berita resmi.
          </span>
          <span>
            Judul, gambar, dan isi berita adalah milik masing-masing sumber.
            Klik berita untuk membaca di situs aslinya.
          </span>
        </div>
      </div>
    </footer>
  );
}
