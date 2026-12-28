import { useEffect, useState } from "react";
import { api } from "../api";

export default function Dashboard({ user }) {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/orders").then(setOrders).catch((e) => setError(e.message));
    api("/api/products").then(setProducts).catch((e) => setError(e.message));
  }, []);

  const sorted = [...orders].sort((a, b) => a.id - b.id);
  const active = sorted.filter((o) => o.status !== "CANCELLED");
  const total = active.reduce((s, o) => s + Number(o.totalAmount), 0);
  const average = active.length ? Math.round(total / active.length) : 0;

  // chart ke points: last 10 orders
  const last = active.slice(-10);
  const max = Math.max(1, ...last.map((o) => Number(o.totalAmount)));
  const points = last.map((o, i) => [
    last.length === 1 ? 300 : 20 + (i * 560) / (last.length - 1),
    190 - (o.totalAmount / max) * 160,
  ]);

  // kaunsa product kitna bika
  const sold = {};
  active.forEach((o) =>
    o.items.forEach((i) => (sold[i.productName] = (sold[i.productName] || 0) + i.quantity))
  );
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 4);

  const recent = [...sorted]
    .reverse()
    .filter((o) =>
      o.items.some((i) => i.productName.toLowerCase().includes(search.toLowerCase()))
    )
    .slice(0, 5);

  const stats = [
    [user.role === "ADMIN" ? "Revenue" : "Total spent", `₹${total}`, "Cancelled hata ke", "#fdf1e4"],
    ["Orders", orders.length, `${orders.length - active.length} cancelled`, "#eaf6ea"],
    ["Average order", `₹${average}`, "Per order", "#e9edfd"],
    ["Products", products.length, "Available catalog", "#e8f4f3"],
    ["Low stock", products.filter((p) => p.stockQuantity < 5).length, "5 se kam", "#fbecef"],
  ];

  return (
    <>
      <div className="topbar">
        <input placeholder="Search orders by product" value={search}
               onChange={(e) => setSearch(e.target.value)} />
        <div className="avatar">{user.name[0].toUpperCase()}</div>
      </div>

      <h1>Welcome back, {user.name}!</h1>
      <p className="muted">Aaj tak ka order summary</p>
      {error && <p className="error">{error}</p>}

      <div className="stats">
        {stats.map(([label, value, note, color]) => (
          <div className="stat" key={label} style={{ background: color }}>
            {label}
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </div>

      <div className="two">
        <div className="panel">
          <h3>Summary</h3>
          <svg className="chart" viewBox="0 0 600 200">
            {[30, 83, 136, 190].map((y) => (
              <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#eef0f3" />
            ))}
            <polyline fill="none" stroke="#16a36a" strokeWidth="3"
                      points={points.map((p) => p.join(",")).join(" ")} />
            {points.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" fill="#16a36a">
                <title>₹{last[i].totalAmount}</title>
              </circle>
            ))}
          </svg>
          <p className="muted">Last {last.length} orders ka amount</p>
        </div>

        <div className="panel">
          <h3>Most ordered products</h3>
          {top.length === 0 && <p className="muted">Abhi koi order nahi hai.</p>}
          {top.map(([name, qty]) => (
            <div className="item" key={name}>
              <div className="thumb">{name[0]}</div>
              <span>{name}</span>
              <span className="badge">{qty} sold</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>Recent orders</h3>
        <table>
          <thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</td>
                <td>₹{o.totalAmount}</td>
                <td><span className={`badge ${o.status}`}>{o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}