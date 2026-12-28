import { useEffect, useState } from "react";
import { api } from "../api";

const empty = { name: "", description: "", price: "", stockQuantity: "", category: "" };

export default function Products({ user, cart, setCart }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isAdmin = user.role === "ADMIN";

  const load = () => api("/api/products").then(setProducts).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  // common kaam: action chalao, message dikhao, list refresh karo
  async function run(action, success) {
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function addToCart(p) {
    const found = cart.find((c) => c.id === p.id);
    if (!found) return setCart([...cart, { ...p, quantity: 1 }]);
    if (found.quantity < p.stockQuantity) {
      setCart(cart.map((c) => (c.id === p.id ? { ...c, quantity: c.quantity + 1 } : c)));
    }
  }

  const placeOrder = () =>
    run(async () => {
      const items = cart.map((c) => ({ productId: c.id, quantity: c.quantity }));
      await api("/api/orders", { method: "POST", body: { items } });
      setCart([]);
    }, "Order place ho gaya");

  const saveProduct = (e) => {
    e.preventDefault();
    run(async () => {
      await api(editId ? `/api/products/${editId}` : "/api/products", {
        method: editId ? "PUT" : "POST",
        body: form,
      });
      setForm(empty);
      setEditId(null);
    }, "Product save ho gaya");
  };

  const remove = (p) => {
    if (window.confirm(`${p.name} delete karna hai?`)) {
      run(() => api(`/api/products/${p.id}`, { method: "DELETE" }), "Product delete ho gaya");
    }
  };

  const edit = (p) => {
    setEditId(p.id);
    setForm({
      name: p.name, description: p.description || "", price: p.price,
      stockQuantity: p.stockQuantity, category: p.category || "",
    });
  };

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  return (
    <>
      <h1>Products</h1>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {isAdmin && (
        <form className="panel" onSubmit={saveProduct}>
          <h3>{editId ? "Edit product" : "Add product"}</h3>
          <div className="form">
            {Object.keys(empty).map((key) => (
              <input
                key={key}
                placeholder={key}
                type={key === "price" || key === "stockQuantity" ? "number" : "text"}
                min="0"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required={key !== "description"}
              />
            ))}
            <button className="btn">{editId ? "Save changes" : "Add product"}</button>
          </div>
        </form>
      )}

      <div className="shop">
        <div className="grid">
          {products.map((p) => (
            <div className="panel" key={p.id}>
              <div className="thumb">{p.name[0]}</div>
              <h3>{p.name}</h3>
              <p className="muted">{p.category} | Stock: {p.stockQuantity}</p>
              <div className="row">
                <strong>₹{p.price}</strong>
                <button className="btn" disabled={p.stockQuantity < 1} onClick={() => addToCart(p)}>
                  Add to cart
                </button>
              </div>
              {isAdmin && (
                <div className="row">
                  <button className="btn light" onClick={() => edit(p)}>Edit</button>
                  <button className="btn danger" onClick={() => remove(p)}>Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>Cart</h3>
          {cart.length === 0 && <p className="muted">Product add karo, yahan dikhega.</p>}
          {cart.map((c) => (
            <div className="row" key={c.id}>
              <span>{c.name} × {c.quantity}</span>
              <button className="btn light" onClick={() => setCart(cart.filter((x) => x.id !== c.id))}>
                Remove
              </button>
            </div>
          ))}
          {cart.length > 0 && (
            <div className="row">
              <strong>Total: ₹{total}</strong>
              <button className="btn" onClick={placeOrder}>Place order</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}