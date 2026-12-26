import { NextResponse, type NextRequest } from "next/server";
import { aiConfig, RateLimiter, runAgent } from "@/lib/ai-server";
import { requestSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";
const limiter = new RateLimiter();

/** Tells the browser whether an AI endpoint is configured. It never returns the key, address or model. */
export function GET() {
  return NextResponse.json({ available: aiConfig() !== null }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const cfg = aiConfig();
  if (!cfg) return NextResponse.json({ ok: false, failed: ["No AI key is set on the server"] });
  const raw = await request.text();
  if (raw.length > 40000) return NextResponse.json({ ok: false, failed: ["Request is too large"] }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ ok: false, failed: ["Request is not valid JSON"] }, { status: 400 }); }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, failed: ["Request failed validation"] }, { status: 400 });
  const visitor = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!limiter.take(visitor)) return NextResponse.json({ ok: false, failed: ["Limit of 20 AI calls an hour reached"] }, { status: 429 });
  return NextResponse.json(await runAgent(parsed.data, cfg));
}
