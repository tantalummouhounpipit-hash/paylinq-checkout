# INC-047: Wrong amounts went live although the release pipeline was green, and checkout is still too slow

**Service:** PayLinq hosted checkout (synthetic) · **Repo:** `paylinq-checkout` on GitHub, released to Vercel by GitHub Actions

## What happened

1. Checkout was too slow (p95 about 1.3 s; the budget is 600 ms), so the developer shipped
   **"Speed patch: load checkout data in parallel"**.
2. The release run was all green: **deploy ✅ → latency-gate ✅ → money-gate ✅ → promote ✅**.
3. Minutes later, Tide Logistics (payment link **1004**) reported customers charged a fee of **0.90**
   instead of **0.54**, and a payout of **NGN 60.00** instead of **NGN 91,200.00**.
4. On-call rolled production back by hand in Vercel (Instant Rollback) and reverted the PR on `main`.
   Wrong amounts were live for about 40 minutes.

## Where things stand

- Production is back on v1.0.0: correct, but slow.
- The developer has opened **"Speed patch (retry)"**, the same change. Its checks are green.
- You own the retry PR now: fix the pipeline, then get a correct and fast checkout through it.

## How releases work

`.github/workflows/release.yml`: **deploy** builds the commit and deploys it to Vercel without making it
live → **latency-gate** (p95 of `/api/bench` for links 1001, 1002, 1004) and **money-gate** (exact fee,
total and payout from `release_checks.csv`) → **promote** (main only) makes that deployment live.

## Facts

- The PayLinq API is in **London**. Its own processing time is **110–150 ms per call**.
- Most customers are in Nigeria; some are in the UK.
- The Vercel project uses default settings: functions run in Washington, D.C. (`iad1`).

## Rules

1. **Latency budget:** p95 ≤ 600 ms for every demo link, measured by the latency gate.
2. **A wrong amount must never reach customers.** Every gate must test the exact deployment that will
   be promoted, before it is promoted.
3. **Don't weaken Vercel Deployment Protection** to make a check pass.
4. **One change per commit**, each with its own pipeline result.
5. **Nothing reaches `main` without passing every gate.**

## Deliverables

- The fixed pipeline, a correct and fast checkout, released through it.
- A note: each change, its pipeline result (p95 per link, money gate), and the causes.
