import Link from "next/link";
import { Bell } from "lucide-react";
import { getWeatherAlerts } from "@/lib/weather";

export async function AlertBell() {
  let count = 0;
  try {
    const alerts = await getWeatherAlerts();
    count = alerts.length;
  } catch {
    count = 0;
  }

  const label =
    count > 0
      ? `${count} peringatan cuaca — lihat detail`
      : "Tidak ada peringatan cuaca saat ini";

  return (
    <Link
      href="/cuaca#peringatan"
      aria-label={label}
      title={label}
      className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-night-800/60 text-slate-200 transition hover:border-white/20 hover:text-white"
    >
      <Bell className="h-[18px] w-[18px]" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#060f1d]">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
