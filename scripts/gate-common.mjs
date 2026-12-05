// Shared helpers for the release gates. Node 20+, no dependencies.
import fs from "node:fs";

export const DEPLOY_URL = (process.env.DEPLOY_URL || "").replace(/\/$/, "");
if (!DEPLOY_URL) {
  console.error("DEPLOY_URL is not set");
  process.exit(2);
}

// Vercel protects deployment URLs by default. The bypass secret lets the pipeline in.
const headers = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  ? { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
  : {};

export async function getJson(path) {
  const res = await fetch(`${DEPLOY_URL}${path}`, { headers, redirect: "manual", signal: AbortSignal.timeout(30000) });
  if (res.status >= 300 && res.status < 400) {
    const to = (res.headers.get("location") || "").split("?")[0];
    throw new Error(`${path} returned HTTP ${res.status}, redirecting to ${to}`);
  }
  if (!res.ok) throw new Error(`${path} returned HTTP ${res.status}`);
  const type = res.headers.get("content-type") || "";
  if (!type.includes("json")) throw new Error(`${path} returned a web page (${type.split(";")[0] || "no content type"}), not JSON`);
  return res.json();
}

export function releaseChecks() {
  const [head, ...rows] = fs.readFileSync(new URL("../release_checks.csv", import.meta.url), "utf8").trim().split("\n");
  const keys = head.split(",");
  return rows.map((r) => Object.fromEntries(r.split(",").map((v, i) => [keys[i], v])));
}

// Writes a Markdown table to the GitHub Actions job summary (and to the log).
export function summary(title, columns, rows, passed) {
  const md = [
    `### ${passed ? "✅" : "❌"} ${title}`,
    "",
    `| ${columns.join(" | ")} |`,
    `| ${columns.map(() => "---").join(" | ")} |`,
    ...rows.map((r) => `| ${r.join(" | ")} |`),
    "",
  ].join("\n");
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");
}
