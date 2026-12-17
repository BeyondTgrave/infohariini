import { NextResponse } from "next/server";
import { runCronTasks } from "@/lib/cron";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  // Di produksi, CRON_SECRET wajib diatur agar endpoint tidak bisa dipicu siapa saja.
  if (!secret) return process.env.NODE_ENV !== "production";
  const auth = req.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return true;
  if (req.headers.get("x-cron-secret") === secret) return true;
  try {
    const url = new URL(req.url);
    if (url.searchParams.get("secret") === secret) return true;
  } catch {
    // abaikan
  }
  return false;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Unauthorized. Sertakan header Authorization: Bearer <CRON_SECRET>.",
      },
      { status: 401 },
    );
  }

  const summary = await runCronTasks();
  return NextResponse.json(summary);
}
