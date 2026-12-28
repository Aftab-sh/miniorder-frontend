const icons = {
  Dashboard: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  Products: "M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0",
  Orders: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6",
};

export default function Sidebar({ page, setPage, user, onLogout }) {
  return (
    <nav className="sidebar">
      <h2><span className="logo">▣</span> MiniOrder</h2>
      <p className="label">GENERAL</p>
      {Object.keys(icons).map((item) => (
        <button key={item} className={page === item ? "active" : ""} onClick={() => setPage(item)}>
          <svg viewBox="0 0 24 24"><path d={icons[item]} /></svg>
          {item}
        </button>
      ))}
      <button className="logout" onClick={onLogout}>Logout ({user.role})</button>
    </nav>
  );
}