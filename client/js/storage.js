const KEY = "watchshop_auth";

export function getAuth() {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
export function setAuth(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}
export function clearAuth() {
  localStorage.removeItem(KEY);
}
export function token() {
  return getAuth()?.token || null;
}
export function user() {
  return getAuth()?.user || null;
}
