import { NextResponse } from "next/server";
import { getApiConfig, getProviderSecretKey } from "../../../lib/config";
import { LINKS } from "../../../lib/paylinqApi";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { linkId, method, token, last4 } = await request.json();
  const link = LINKS[linkId];
  if (!link) {
    return NextResponse.json({ error: "Unknown payment link" }, { status: 404 });
  }

  const { baseUrl, target } = getApiConfig();
  getProviderSecretKey(); // would authorise the real API call

  // Simulated call to the PayLinq API. A real app would POST to
  // `${baseUrl}/payment_attempts` with the secret key in the Authorization header.
  const attemptId = `att_${Math.random().toString(36).slice(2, 10)}`;
  console.log(
    `[attempts] link=${linkId} method=${method} api=${target} (${baseUrl}) token=${token} last4=${last4} -> ${attemptId}`
  );

  return NextResponse.json({ attemptId, status: "pending", method, apiTarget: target });
}
