import { useEffect, useState } from "react";
import { api } from "./api";
import Sidebar from "./components/Sidebar";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orders from "./pages/Orders";

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("Dashboard");
  const [cart, setCart] = useState([]);

  // refresh ke baad bhi login bana rahe
  useEffect(() => {
    if (localStorage.getItem("token")) {
      api("/api/users/me").then(setUser).catch(() => localStorage.removeItem("token"));
    }
  }, []);

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setCart([]);
    setPage("Dashboard");
  }

  if (!user) return <Auth onLogin={setUser} />;

  return (
    <div className="layout">
      <Sidebar page={page} setPage={setPage} user={user} onLogout={logout} />
      <main className="main">
        {page === "Dashboard" && <Dashboard user={user} />}
        {page === "Products" && <Products user={user} cart={cart} setCart={setCart} />}
        {page === "Orders" && <Orders />}
      </main>
    </div>
  );
}