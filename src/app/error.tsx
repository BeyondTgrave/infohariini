"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center justify-center px-4 py-24 text-center md:px-6 lg:px-8">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
        <TriangleAlert className="h-8 w-8" />
      </span>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
        Terjadi kendala
      </p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
        Halaman gagal dimuat
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-400">
        Bisa jadi sumber data eksternal sedang tidak merespons. Coba muat ulang
        halaman; data yang tersimpan akan dipakai bila tersedia.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3b9bff] to-[#1b5fd6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(47,139,245,0.9)] transition hover:brightness-110"
      >
        <RefreshCw className="h-4 w-4" /> Coba lagi
      </button>
    </div>
  );
}
