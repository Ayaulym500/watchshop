import { API_BASE } from "./config.js";
import { token } from "./storage.js";

async function request(path, { method="GET", body, auth=true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const t = token();
  if (auth && t) headers.Authorization = "Bearer " + t;

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }

  if (!res.ok) {
    const msg = data?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  health: () => request("/health", { auth:false }),
  register: (payload) => request("/auth/register", { method:"POST", body: payload, auth:false }),
  login: (payload) => request("/auth/login", { method:"POST", body: payload, auth:false }),
  me: () => request("/auth/me"),

  listWatches: (qs="") => request("/watches" + qs, { auth:false }),
  getWatch: (id) => request(`/watches/${id}`, { auth:false }),
  createWatch: (payload) => request("/watches", { method:"POST", body: payload }),
  updateWatch: (id, payload) => request(`/watches/${id}`, { method:"PUT", body: payload }),
  deleteWatch: (id) => request(`/watches/${id}`, { method:"DELETE" }),
  incStock: (id, amount) => request(`/watches/${id}/stock/inc`, { method:"PATCH", body:{ amount } }),
  updateImages: (id, add=[], remove=[]) => request(`/watches/${id}/images`, { method:"PATCH", body:{ add, remove } }),
  addReview: (id, rating, comment) => request(`/watches/${id}/reviews`, { method:"POST", body:{ rating, comment } }),

  createOrder: (payload) => request("/orders", { method:"POST", body: payload }),
  myOrders: () => request("/orders/my"),
  allOrders: () => request("/orders"),
  getOrder: (id) => request(`/orders/${id}`),
  updateOrderStatus: (id, status) => request(`/orders/${id}/status`, { method:"PATCH", body:{ status } }),

  salesByBrand: () => request("/stats/sales-by-brand"),
  topWatches: () => request("/stats/top-watches")
};
