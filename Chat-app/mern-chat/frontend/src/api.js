export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function api(path, { method = "GET", body } = {}) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const headers = {};
  if (user) headers.Authorization = "Bearer " + user.token;
  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(API + "/api" + path, { method, headers, body: payload });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Kuch gadbad ho gayi");
  return data;
}
