import { useState } from "react";
import { api } from "../api";

export default function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    localStorage.removeItem("token");
    try {
      if (isRegister) {
        await api("/api/users/register", { method: "POST", body: form });
        setIsRegister(false);
        setMessage("Account ban gaya, ab login karo");
      } else {
        const data = await api("/api/users/login", {
          method: "POST",
          body: { email: form.email, password: form.password },
        });
        localStorage.setItem("token", data.token);
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="panel auth" onSubmit={submit}>
      <h2>{isRegister ? "Create account" : "Login to MiniOrder"}</h2>
      {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
      <button className="btn">{isRegister ? "Register" : "Login"}</button>
      <button type="button" className="btn light" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? "Already have an account? Login" : "New here? Register"}
      </button>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
    </form>
  );
}