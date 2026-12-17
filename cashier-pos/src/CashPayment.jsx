import { useState } from "react";
import "./CashPayment.css";

const METHOD_LABELS = {
  cash: "Cash",
  gcash: "GCash / E-wallet",
  card: "Debit / Credit Card",
};

function CashPayment({ order, total, onPay }) {
  const [method, setMethod] = useState("cash");
  const [cash, setCash] = useState("");
  const [reference, setReference] = useState("");

  if (order.status !== "Pending Payment") {
    if (order.cash === undefined) return null;
    return (
      <div className="cash-box cash-paid">
        <div className="cash-line">
          <span>Method</span>
          <strong>{METHOD_LABELS[order.method] || "Cash"}</strong>
        </div>
        {order.reference && (
          <div className="cash-line">
            <span>Reference</span>
            <strong>{order.reference}</strong>
          </div>
        )}
        <div className="cash-line">
          <span>Paid</span>
          <strong>₱{Number(order.cash).toFixed(2)}</strong>
        </div>
        <div className="cash-line">
          <span>Change</span>
          <strong>₱{Number(order.change).toFixed(2)}</strong>
        </div>
      </div>
    );
  }

  const isCash = method === "cash";
  const cashNumber = isCash ? Number(cash) || 0 : total;
  const change = cashNumber - total;
  const enough =
    cashNumber >= total && total > 0 && (isCash || reference.trim() !== "");

  return (
    <div className="cash-box">
      <label className="cash-label">Payment method</label>
      <select
        className="cash-input"
        value={method}
        onChange={(e) => setMethod(e.target.value)}
      >
        <option value="cash">Cash</option>
        <option value="gcash">GCash / E-wallet</option>
        <option value="card">Debit / Credit Card</option>
      </select>

      {isCash ? (
        <>
          <label className="cash-label" style={{ marginTop: 10 }}>
            Cash received (₱)
          </label>
          <input
            className="cash-input"
            type="number"
            min="0"
            placeholder="Enter amount"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
          />
          <div className="cash-quick">
            <button type="button" onClick={() => setCash(total.toFixed(2))}>
              Exact
            </button>
            {[100, 200, 500, 1000].map((amt) => (
              <button type="button" key={amt} onClick={() => setCash(String(amt))}>
                ₱{amt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <label className="cash-label" style={{ marginTop: 10 }}>
            Reference / Approval no.
          </label>
          <input
            className="cash-input"
            type="text"
            placeholder="e.g. GCash ref or card approval code"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </>
      )}

      <div className="cash-line">
        <span>Total</span>
        <strong>₱{total.toFixed(2)}</strong>
      </div>
      {isCash && (
        <div className="cash-line">
          <span>Change</span>
          <strong className={enough ? "cash-ok" : "cash-short"}>
            {cash === ""
              ? "₱0.00"
              : enough
              ? `₱${change.toFixed(2)}`
              : `Short ₱${(total - cashNumber).toFixed(2)}`}
          </strong>
        </div>
      )}

      <button
        className="cash-pay"
        disabled={!enough}
        onClick={() => {
          onPay(order.id, cashNumber, method, reference);
          setCash("");
          setReference("");
        }}
      >
        ✓ Confirm Payment
      </button>
    </div>
  );
}

export default CashPayment;