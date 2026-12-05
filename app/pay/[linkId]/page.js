import { notFound } from "next/navigation";
import { getApiConfig } from "../../../lib/config";
import { loadCheckout } from "../../../lib/checkout";
import { functionRegion } from "../../../lib/paylinqApi";
import { createTimer, instanceInfo } from "../../../lib/timer";
import { APP_VERSION } from "../../../lib/version";
import PayForm from "./PayForm";

export const dynamic = "force-dynamic";

const card = { background: "#fff", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(20,33,61,0.08)" };
const row = { display: "flex", justifyContent: "space-between", margin: "6px 0" };

function money(amount, currency) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(amount);
}

function Diagnostics({ timer, total, instance, linkId }) {
  const scale = Math.max(total, 1);
  return (
    <section style={{ ...card, marginTop: 16, fontSize: 13, fontFamily: "ui-monospace, Menlo, monospace" }}>
      <strong>Diagnostics</strong>
      <div style={row}><span>Function region</span><span>{functionRegion()}</span></div>
      <div style={row}><span>Server time (data loading)</span><span>{total} ms</span></div>
      <div style={row}><span>Instance</span><span>{instance.cold ? "COLD start" : "warm"} · request #{instance.invocation} · age {instance.instanceAgeSec}s</span></div>
      <div style={{ marginTop: 10 }}>
        {timer.steps.map((s) => (
          <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 8, margin: "3px 0" }}>
            <span style={{ width: 130 }}>{s.name}</span>
            <span style={{ position: "relative", flex: 1, height: 10, background: "#eef1f7", borderRadius: 3 }}>
              <span style={{ position: "absolute", left: `${(s.start / scale) * 100}%`, width: `${(s.ms / scale) * 100}%`, top: 0, bottom: 0, background: "#1d4ed8", borderRadius: 3 }} />
            </span>
            <span style={{ width: 56, textAlign: "right" }}>{s.ms} ms</span>
          </div>
        ))}
      </div>
      <p style={{ margin: "10px 0 0" }}>
        <a href={`/api/bench?link=${linkId}&n=20`}>Run benchmark (20 requests)</a>
      </p>
    </section>
  );
}

export default async function PayPage({ params, searchParams }) {
  const { linkId } = await params;
  const { debug } = await searchParams;
  getApiConfig(); // fails loudly if the API isn't configured for this deployment

  const instance = instanceInfo();
  const timer = createTimer();
  const checkout = await loadCheckout(linkId, timer);
  if (!checkout) notFound();
  const total = timer.total();
  console.log(`[timing] link=${linkId} region=${functionRegion()} total=${total}ms cold=${instance.cold} steps=${timer.steps.map((s) => `${s.name}:${s.ms}`).join(",")}`);

  const { link, merchant } = checkout;
  return (
    <div>
      <div style={card}>
        <p style={{ margin: 0, color: "#5c677d" }}>{merchant.name}</p>
        <h1 style={{ fontSize: 22, margin: "4px 0 2px" }}>Pay securely</h1>
        <p style={{ margin: "0 0 12px" }}>{link.description}</p>
        <div style={row}><span>Amount</span><span>{money(link.amount, link.currency)}</span></div>
        <div style={row}><span>Processing fee</span><span>{money(checkout.fee, link.currency)}</span></div>
        <div style={{ ...row, fontSize: 22, fontWeight: 700, margin: "10px 0 4px" }}><span>Total</span><span>{money(checkout.total, link.currency)}</span></div>
        <p style={{ fontSize: 12, color: "#5c677d", margin: "0 0 18px" }}>
          Merchant receives {money(checkout.merchantReceives, checkout.settlementCurrency)}
        </p>
        <PayForm linkId={linkId} />
      </div>
      {debug && <Diagnostics timer={timer} total={total} instance={instance} linkId={linkId} />}
      <p style={{ fontSize: 11, color: "#8a93a6", textAlign: "center" }}>paylinq-checkout v{APP_VERSION}</p>
    </div>
  );
}
