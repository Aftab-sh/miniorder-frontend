import { useEffect, useState } from "react";
import { api } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = () => api("/api/orders").then(setOrders).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    setError("");
    try {
      await api(`/api/orders/${id}/cancel`, { method: "PUT" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <h1>Orders</h1>
      {error && <p className="error">{error}</p>}
      <div className="panel">
        <table>
          <thead>
            <tr><th>Order</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</td>
                <td>₹{o.totalAmount}</td>
                <td>{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                <td>
                  {o.status !== "CANCELLED" && (
                    <button className="btn danger" onClick={() => cancel(o.id)}>Cancel order</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="muted">Abhi koi order nahi hai. Products se pehla order karo.</p>}
      </div>
    </>
  );
}