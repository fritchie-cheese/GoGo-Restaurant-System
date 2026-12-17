import "./Transactions.css";

function Transactions({ orders, getTotal }) {
  // Paid and completed orders, newest first
  const paidOrders = orders
    .filter((o) => o.status === "Paid" || o.status === "Completed")
    .slice()
    .reverse();

  const today = new Date().toLocaleDateString();

  const allTimeSales = paidOrders.reduce((sum, o) => sum + getTotal(o), 0);

  const todayOrders = paidOrders.filter(
    (o) => o.paidAt && o.paidAt.split(",")[0] === today
  );
  const todaySales = todayOrders.reduce((sum, o) => sum + getTotal(o), 0);

  return (
    <section className="tx-wrap">
           <div className="tx-heading">
        <h2>Transactions</h2>
        <p>All paid orders and sales totals.</p>
        <button
          type="button"
          className="tx-printbtn"
          onClick={() => window.print()}
        >
          🖨 Print Daily Sales
        </button>
      </div>

      <div className="tx-cards">
        <div className="tx-card">
          <span className="tx-label">💰 Today's Sales</span>
          <strong>₱{todaySales.toFixed(2)}</strong>
          <small>{todayOrders.length} orders today</small>
        </div>
        <div className="tx-card">
          <span className="tx-label">📈 All-Time Sales</span>
          <strong>₱{allTimeSales.toFixed(2)}</strong>
          <small>{paidOrders.length} paid orders</small>
        </div>
      </div>

      <div className="tx-scroll">
        <table className="tx-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Method</th>
              <th>Total</th>
              <th>Cash</th>
              <th>Change</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {paidOrders.length === 0 && (
              <tr>
                <td colSpan="8" className="tx-empty">
                  No paid orders yet.
                </td>
              </tr>
            )}
            {paidOrders.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.id}</strong></td>
                <td>{o.customer}</td>
                <td>{o.paidAt || "-"}</td>
                                <td>{o.method === "gcash" ? "GCash" : o.method === "card" ? "Card" : o.method ? "Cash" : "-"}</td>
                <td>₱{getTotal(o).toFixed(2)}</td>
                <td>{o.cash !== undefined ? `₱${Number(o.cash).toFixed(2)}` : "-"}</td>
                <td>{o.change !== undefined ? `₱${Number(o.change).toFixed(2)}` : "-"}</td>
                <td>
                  <span
                    className={
                      o.status === "Completed" ? "tx-badge tx-done" : "tx-badge tx-paid"
                    }
                  >
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Transactions;
