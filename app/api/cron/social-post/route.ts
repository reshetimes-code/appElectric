import { NextResponse } from "next/server";
import { timingSafeEqual } from "@/lib/adminSession";
import { runDailyPost } from "@/lib/server/socialBot";

export const dynamic = "force-dynamic";

/** Called once a day by Cloud Scheduler. `?dry=1` returns the post preview without publishing. */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  const given = request.headers.get("x-cron-secret") ?? "";
  if (!secret || given.length !== secret.length || !timingSafeEqual(given, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await runDailyPost(new URL(request.url).searchParams.get("dry") === "1");
    const failed = "errors" in result && Object.keys(result.errors ?? {}).length > 0;
    // A non-2xx status makes the failure visible in Cloud Scheduler.
    return NextResponse.json(result, { status: failed ? 502 : 200 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}
