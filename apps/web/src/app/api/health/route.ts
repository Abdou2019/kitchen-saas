import { NextResponse } from "next/server";

/** Load-balancer / uptime probe — no secrets, no database call. */
export function GET() {
  return NextResponse.json({
    ok: true,
    service: "kitchen-web",
    timestamp: new Date().toISOString(),
  });
}