import * as api from "./paylinqApi";

const round2 = (n) => Math.round(n * 100) / 100;

// Loads everything the checkout page needs for one payment link.
export async function loadCheckout(linkId, timer) {
  const link = await api.getLink(linkId, timer);
  if (!link) return null;

  const merchant = await api.getMerchant(link.merchantId, timer);
  const methods = await api.getPaymentMethods(link.merchantId, timer);
  const risk = await api.getRiskConfig(link.merchantId, timer);
  const quote = await api.getFeeQuote(merchant.feePlan, link.amount, link.currency, timer);
  const fx = await api.getFxRate(link.currency, merchant.settlementCurrency, timer);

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
