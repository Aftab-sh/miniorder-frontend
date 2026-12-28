// const API = "http://localhost:8080";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";


// saari backend calls yahin se jaayengi
export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(
      data?.message || data?.error || (data && Object.values(data).join(", ")) ||
      `Request fail hui (${res.status})`
    );
  }
  return data;
}