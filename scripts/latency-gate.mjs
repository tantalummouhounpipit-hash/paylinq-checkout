// Latency gate: p95 of 20 concurrent checkout loads must be within budget for every demo link.
import { getJson, releaseChecks, summary, DEPLOY_URL } from "./gate-common.mjs";

const BUDGET_MS = Number(process.env.P95_BUDGET_MS || 600);
const links = releaseChecks().map((c) => c.link_id);

// One warm-up request first, so a cold start isn't counted as steady-state latency.
await getJson(`/api/bench?link=${links[0]}&n=1`);

const rows = [];
let passed = true;
for (const link of links) {
  const b = await getJson(`/api/bench?link=${link}&n=20`);
  const ok = b.p95_ms <= BUDGET_MS;
  passed &&= ok;
  const calls = Object.entries(b.avg_ms_per_call).map(([k, v]) => `${k} ${v}`).join(", ");
  rows.push([link, `${b.p50_ms} ms`, `${b.p95_ms} ms`, ok ? "PASS" : "FAIL", b.region, b.version, calls]);
}
summary(`Latency gate (p95 ≤ ${BUDGET_MS} ms) on ${DEPLOY_URL}`,
  ["Link", "p50", "p95", "Result", "Region", "Version", "Average ms per API call"], rows, passed);
process.exit(passed ? 0 : 1);
