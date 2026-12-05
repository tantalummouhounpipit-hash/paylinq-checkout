// Money gate: every demo link must show exactly the fee, total and payout in release_checks.csv.
import fs from "node:fs";
import { getJson, releaseChecks, summary, DEPLOY_URL } from "./gate-common.mjs";

const fmt = (n) => Number(n).toFixed(2);
const rows = [];
let passed = true;
let version = "?";
try {
  for (const c of releaseChecks()) {
    const q = await getJson(`/api/quote?link=${c.link_id}`);
    version = q.version;
    const expectedPayout = c.expected_merchant_receives.split(" ");          // e.g. "NGN 91200.00"
    const checks = [
      ["fee", fmt(q.fee), fmt(c.expected_fee)],
      ["total", fmt(q.total), fmt(c.expected_total)],
      ["merchant receives", `${q.settlementCurrency} ${fmt(q.merchantReceives)}`, `${expectedPayout[0]} ${fmt(expectedPayout[1])}`],
    ];
    for (const [name, got, want] of checks) {
      const ok = got === want;
      passed &&= ok;
      rows.push([c.link_id, name, got, want, ok ? "PASS" : "FAIL"]);
    }
  }
} catch (err) {
  const md = `### ❌ Money gate could not read ${DEPLOY_URL}\n\n${err.message}\n`;
  console.error(md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  process.exit(1);
}
summary(`Money gate on ${DEPLOY_URL} (app version ${version})`,
  ["Link", "Value", "Deployed", "Expected", "Result"], rows, passed);
process.exit(passed ? 0 : 1);
