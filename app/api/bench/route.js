import { NextResponse } from "next/server";
import { loadCheckout } from "../../../lib/checkout";
import { functionRegion } from "../../../lib/paylinqApi";
import { createTimer } from "../../../lib/timer";
import { APP_VERSION } from "../../../lib/version";

export const dynamic = "force-dynamic";

// Runs the checkout data loading n times (as concurrent requests) and reports latency.
export async function GET(request) {
  const url = new URL(request.url);
  const linkId = url.searchParams.get("link") || "1001";
  const n = Math.min(Math.max(parseInt(url.searchParams.get("n") || "20", 10), 1), 50);

  const runs = await Promise.all(
    Array.from({ length: n }, async () => {
      const timer = createTimer();
      await loadCheckout(linkId, timer);
      return { total: timer.total(), steps: timer.steps };
    })
  );

  const totals = runs.map((r) => r.total).sort((a, b) => a - b);
  const pct = (p) => totals[Math.min(totals.length - 1, Math.ceil((p / 100) * totals.length) - 1)];
  const avgStep = {};
  for (const r of runs) for (const s of r.steps) avgStep[s.name] = (avgStep[s.name] || 0) + s.ms / n;
  for (const k of Object.keys(avgStep)) avgStep[k] = Math.round(avgStep[k]);

  const body = {
    version: APP_VERSION,
    region: functionRegion(),
    link: linkId,
    requests: n,
    p50_ms: pct(50),
    p95_ms: pct(95),
    max_ms: totals[totals.length - 1],
    budget_p95_ms: 600,
    within_budget: pct(95) <= 600,
    avg_ms_per_call: avgStep,
  };
  console.log(`[bench] ${JSON.stringify(body)}`);
  return NextResponse.json(body);
}
