import { NextResponse } from "next/server";
import { loadCheckout } from "../../../lib/checkout";
import { APP_VERSION } from "../../../lib/version";

export const dynamic = "force-dynamic";

// The amounts the checkout page shows for one link, as JSON. Used by the release checks.
export async function GET(request) {
  const linkId = new URL(request.url).searchParams.get("link") || "1001";
  const checkout = await loadCheckout(linkId, null);
  if (!checkout) return NextResponse.json({ error: "Unknown link" }, { status: 404 });
  return NextResponse.json({
    version: APP_VERSION,
    link: linkId,
    currency: checkout.link.currency,
    fee: checkout.fee,
    total: checkout.total,
    merchantReceives: checkout.merchantReceives,
    settlementCurrency: checkout.settlementCurrency,
  });
}
