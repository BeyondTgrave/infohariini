import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Healthcheck ringan untuk Docker/load balancer (tidak menyentuh DB atau API eksternal). */
export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "infohariini",
    time: new Date().toISOString(),
  });
}
