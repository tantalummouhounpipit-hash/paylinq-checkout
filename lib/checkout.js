import * as api from "./paylinqApi";

const round2 = (n) => Math.round(n * 100) / 100;

// Loads everything the checkout page needs for one payment link.
export async function loadCheckout(linkId, timer) {
  const link = await api.getLink(linkId, timer);
  if (!link) return null;

  // SPEED PATCH: run every call after the link lookup in parallel.
  // The merchant isn't loaded yet at this point, so the fee quote and FX use
  // the defaults (standard plan, settle in the link's currency).
  // TODO: switch to the merchant's own fee plan and settlement currency later.
    const [merchant, methods, risk] = await Promise.all([
    api.getMerchant(link.merchantId, timer),
    api.getPaymentMethods(link.merchantId, timer),
    api.getRiskConfig(link.merchantId, timer),
  ]);

  const [quote, fx] = await Promise.all([
    api.getFeeQuote(merchant.feePlan, link.amount, link.currency, timer),
    api.getFxRate(link.currency, merchant.settlementCurrency, timer),
  ]);
  
  return {
    link,
    merchant,
    methods,
    risk,
    fee: quote.fee,
    total: round2(link.amount + quote.fee),
    merchantReceives: round2(link.amount * fx.rate),
    settlementCurrency: merchant.settlementCurrency,
  };
}
