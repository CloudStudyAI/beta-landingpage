import { NextResponse } from "next/server";

import { CLOUD_INTERESTS, type CloudInterest } from "../../../lib/landing-tracking";

export const dynamic = "force-dynamic";

// Anonymous count of the "coming soon" clouds: one fixed log line per click, without IP,
// cookie, e-mail or user agent, so it says which cloud is asked for without measuring anyone.
export async function POST(request: Request) {
  const body = (await request.text()).slice(0, 16);
  if (!CLOUD_INTERESTS.includes(body as CloudInterest)) {
    return new NextResponse(null, { status: 400 });
  }
  console.log(`cloud_interest value=${body}`);
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
