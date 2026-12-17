import { useState } from "react";
import "./Receipt.css";

function Receipt({ order, total }) {
  const [show, setShow] = useState(false);

  // Only show for orders that are already paid
  if (order.status === "Pending Payment") return null;

  const hasCash = order.cash !== undefined;

  return (
    <div className="receipt-wrap">
      <button
        type="button"
        className="receipt-toggle"
        onClick={() => setShow(!show)}
      >
        🧾 {show ? "Hide Receipt" : "View Receipt"}
      </button>

      {show && (
        <>
          <div className="receipt-print">
            <h3 className="receipt-center">GoGo Restaurant</h3>
            <p className="receipt-center receipt-small">Official Receipt</p>
            <hr />

            <p className="receipt-small">Order No: {order.id}</p>
            <p className="receipt-small">Customer: {order.customer}</p>
                        {order.method && (
              <p className="receipt-small">
                Paid by:{" "}
                {order.method === "gcash"
                  ? "GCash / E-wallet"
                  : order.method === "card"
                  ? "Card"
                  : "Cash"}
              </p>
            )}
            {order.reference && (
              <p className="receipt-small">Ref: {order.reference}</p>
            )}
            {order.paidAt && (
              <p className="receipt-small">Date: {order.paidAt}</p>
            )}
            <hr />

            {order.items.map((item, index) => (
              <div className="receipt-item" key={index}>
                <div>
                  <div>{item.name}</div>
                  <div className="receipt-small">
                    {item.quantity} x ₱{item.price.toFixed(2)}
                  </div>
                </div>
                <div>₱{(item.price * item.quantity).toFixed(2)}</div>
              </div>
            ))}
            <hr />
            {order.discount > 0 && (
              <div className="receipt-line">
                <span>Discount ({order.discount * 100}%)</span>
                <span>
                  -₱{(order.items.reduce((s, i) => s + i.price * i.quantity, 0) - total).toFixed(2)}
                </span>
              </div>
            )}
            <div className="receipt-line receipt-bold">
              <span>TOTAL</span>
              <span>₱{total.toFixed(2)}</span>
            </div>

            {hasCash && (
              <>
                          {order.discount > 0 && (
              <div className="receipt-line">
                <span>Discount ({order.discount * 100}%)</span>
                <span>
                  -₱{(order.items.reduce((s, i) => s + i.price * i.quantity, 0) - total).toFixed(2)}
                </span>
              </div>
            )}
                <div className="receipt-line">
                  <span>Cash</span>
                  <span>₱{Number(order.cash).toFixed(2)}</span>
                </div>
                <div className="receipt-line">
                  <span>Change</span>
                  <span>₱{Number(order.change).toFixed(2)}</span>
                </div>
              </>
            )}
            <hr />

            <p className="receipt-center receipt-small">
              Thank you! Please come again.
            </p>
          </div>

          <button
            type="button"
            className="receipt-printbtn"
            onClick={() => window.print()}
          >
            🖨 Print Receipt
          </button>
        </>
      )}
    </div>
  );
}

export default Receipt;