/**
 * Scheduler internal untuk deployment self-hosted (Docker di Main PC).
 * Nonaktif secara default; aktifkan dengan ENABLE_INTERNAL_CRON=1.
 *
 * Saat aktif, semua sumber data di-refresh setiap CRON_INTERVAL_MINUTES
 * (default 30 menit) tanpa perlu scheduler eksternal — berguna agar baseline
 * lalu lintas dan arsip berita tetap terisi walau dashboard tidak dibuka.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.ENABLE_INTERNAL_CRON !== "1") return;

  const g = globalThis as typeof globalThis & { __ihCronStarted?: boolean };
  if (g.__ihCronStarted) return;
  g.__ihCronStarted = true;

  const rawMinutes = Number(process.env.CRON_INTERVAL_MINUTES ?? "30");
  const minutes =
    Number.isFinite(rawMinutes) && rawMinutes >= 5 ? rawMinutes : 30;
  const intervalMs = minutes * 60_000;

  const { runCronTasks } = await import("./lib/cron");

  const run = async () => {
    const startedAt = Date.now();
    try {
      const summary = await runCronTasks();
      const trafficLabel =
        "source" in summary.traffic
          ? `${summary.traffic.source} (indeks ${summary.traffic.index})`
          : "gagal";
      console.log(
        `[cron:internal] refresh selesai dalam ${Date.now() - startedAt} ms — lalu lintas: ${trafficLabel}, berita hari ini: ${summary.news?.todayItems ?? 0}`,
      );
    } catch (err) {
      console.error(
        "[cron:internal] refresh gagal:",
        err instanceof Error ? err.message : err,
      );
    }
  };

  // Beri waktu server & database siap sebelum refresh pertama.
  const firstRun = setTimeout(() => {
    void run();
  }, 6000);
  const timer = setInterval(() => {
    void run();
  }, intervalMs);

  // Jangan menahan proses tetap hidup hanya karena timer ini.
  firstRun.unref?.();
  timer.unref?.();

  console.log(
    `[cron:internal] scheduler aktif — refresh tiap ${minutes} menit (pertama ~6 detik lagi)`,
  );
}
