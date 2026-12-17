import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center justify-center px-4 py-24 text-center md:px-6 lg:px-8">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-brand-400">
        <Compass className="h-8 w-8" />
      </span>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-brand-400">
        Halaman tidak ditemukan
      </p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
        Sepertinya Anda tersesat di luar jalur
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-400">
        Halaman yang Anda cari tidak ada, sudah dipindahkan, atau alamatnya
        salah ketik. Mari kembali ke ringkasan hari ini.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3b9bff] to-[#1b5fd6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(47,139,245,0.9)] transition hover:brightness-110"
      >
        <Home className="h-4 w-4" /> Kembali ke Beranda
      </Link>
    </div>
  );
}
