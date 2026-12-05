// Simulated PayLinq API client (synthetic: no real network calls).
//
// The real PayLinq API is hosted in London. This simulator reproduces how a
// call behaves from a Vercel Function: network round trip from the function's
// region to London, plus the API's own processing time. Server-only.

const ROUND_TRIP_TO_LONDON_MS = {
  lhr1: 4, dub1: 12, cdg1: 10, fra1: 16, arn1: 30,
  iad1: 76, cle1: 86, pdx1: 140, sfo1: 142,
  cpt1: 160, bom1: 118, gru1: 190, sin1: 172, hkg1: 205, hnd1: 220, icn1: 228, kix1: 224, syd1: 268,
};
const PROCESSING_MS = 110;
const JITTER_MS = 40;

export function functionRegion() {
  // VERCEL_REGION is set by Vercel at runtime. Locally, behave like Vercel's default region.
  return process.env.VERCEL_REGION || "iad1";
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function call(name, timer, produce) {
  const rtt = ROUND_TRIP_TO_LONDON_MS[functionRegion()] ?? 150;
  const start = timer ? timer.now() : 0;
  await sleep(rtt + PROCESSING_MS + Math.random() * JITTER_MS);
  const result = produce();
  if (timer) timer.record(name, start, timer.now());
  return result;
}

// ---- synthetic data -------------------------------------------------------

export const LINKS = {
  "1001": { merchantId: "m1", description: "Birthday cake deposit", amount: 4500, currency: "NGN" },
  "1002": { merchantId: "m2", description: "A3 poster order", amount: 12000, currency: "NGN" },
  "1004": { merchantId: "m3", description: "Freight booking (UK lane)", amount: 60, currency: "USD" },
};

const MERCHANTS = {
  m1: { name: "Kora Bakery (demo)", feePlan: "standard", settlementCurrency: "NGN" },
  m2: { name: "Lumen Prints (demo)", feePlan: "standard", settlementCurrency: "NGN" },
  m3: { name: "Tide Logistics (demo)", feePlan: "enterprise", settlementCurrency: "NGN" },
};

const FEE_PLANS = {
  standard: { rate: 0.015, fixedNGN: 100, capNGN: 2000 },
  enterprise: { rate: 0.009, fixedNGN: 0, capNGN: null },
};

const FX = { "USD->NGN": 1520, "NGN->NGN": 1, "USD->USD": 1 };

const round2 = (n) => Math.round(n * 100) / 100;

// ---- API calls --------------------------------------------------------------

export const getLink = (linkId, timer) => call("getLink", timer, () => LINKS[linkId] ?? null);

export const getMerchant = (merchantId, timer) => call("getMerchant", timer, () => MERCHANTS[merchantId]);

export const getPaymentMethods = (merchantId, timer) =>
  call("getPaymentMethods", timer, () => (merchantId === "m3" ? ["card", "bank_transfer"] : ["card"]));

export const getRiskConfig = (merchantId, timer) =>
  call("getRiskConfig", timer, () => ({ threeDSecure: merchantId !== "m1", maxAttempts: 3 }));

export const getFeeQuote = (feePlan, amount, currency, timer) =>
  call("getFeeQuote", timer, () => {
    const plan = FEE_PLANS[feePlan];
    if (!plan) throw new Error(`Unknown fee plan: ${feePlan}`);
    let fee = amount * plan.rate + (currency === "NGN" ? plan.fixedNGN : 0);
    if (plan.capNGN && currency === "NGN") fee = Math.min(fee, plan.capNGN);
    return { feePlan, fee: round2(fee) };
  });

export const getFxRate = (from, to, timer) =>
  call("getFxRate", timer, () => {
    const rate = FX[`${from}->${to}`];
    if (!rate) throw new Error(`No FX rate for ${from}->${to}`);
    return { from, to, rate };
  });
