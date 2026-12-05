"use client";

import { useState } from "react";

// Publishable key only: anything prefixed NEXT_PUBLIC_ is sent to the browser.
const providerKey = process.env.NEXT_PUBLIC_PROVIDER_PUBLISHABLE_KEY || "";

function tokenise(cardNumber) {
  // Simulated provider tokenisation: no card data leaves this function.
  const last4 = cardNumber.replace(/\D/g, "").slice(-4);
  return { token: `tok_FAKE_${Date.now()}`, last4, keyHint: providerKey.slice(0, 12) };
}

export default function PayForm({ linkId }) {
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function pay(event) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    const card = tokenise(cardNumber);
    const res = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId, method: "card", token: card.token, last4: card.last4 }),
    });
    const body = await res.json().catch(() => ({ error: "Unexpected response" }));
    setResult({ ok: res.ok, ...body });
    setBusy(false);
  }

  return (
    <form onSubmit={pay}>
      <label style={{ display: "block", fontSize: 14, marginBottom: 6 }}>Card number (test only)</label>
      <input
        value={cardNumber}
        onChange={(e) => setCardNumber(e.target.value)}
        style={{ width: "100%", boxSizing: "border-box", padding: 10, fontSize: 16, borderRadius: 8, border: "1px solid #c5cbd8" }}
      />
      <button
        type="submit"
        disabled={busy}
        style={{ marginTop: 16, width: "100%", padding: 12, fontSize: 16, borderRadius: 8, border: 0, background: "#1d4ed8", color: "#fff", cursor: "pointer" }}
      >
        {busy ? "Processing…" : "Pay now"}
      </button>
      {result && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: result.ok ? "#e7f6ec" : "#fdecec", fontSize: 14 }}>
          {result.ok ? (
            <>
              Attempt <strong>{result.attemptId}</strong> {result.status}.<br />
              API environment: <strong>{result.apiTarget}</strong>
            </>
          ) : (
            <>Payment failed: {result.error}</>
          )}
        </div>
      )}
    </form>
  );
}
