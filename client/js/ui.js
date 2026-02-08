import { user, clearAuth } from "./storage.js";

export function mountNav(active="") {
  const u = user();
  const nav = document.querySelector("#nav");
  if (!nav) return;

  nav.innerHTML = `
    <div class="brand">
      <span>⌚ WatchShop</span>
      <span class="badge">NoSQL</span>
    </div>
    <div class="links">
      <a class="btn ${active==="catalog"?"primary":""}" href="./index.html">Catalog</a>
      <a class="btn ${active==="cart"?"primary":""}" href="./cart.html">Cart</a>
      <a class="btn ${active==="orders"?"primary":""}" href="./orders.html">Orders</a>
      ${u?.role==="admin" ? `<a class="btn ${active==="admin"?"primary":""}" href="./admin.html">Admin</a>` : ""}
      ${u ? `<button id="logoutBtn" class="btn danger">Logout (${u.name})</button>` : `<a class="btn ${active==="login"?"primary":""}" href="./login.html">Login</a>`}
    </div>
  `;

  const btn = nav.querySelector("#logoutBtn");
  if (btn) btn.addEventListener("click", () => {
    clearAuth();
    window.location.href = "./login.html";
  });
}

export function toast(msg, type="ok") {
  const el = document.querySelector("#toast");
  if (!el) return alert(msg);
  el.className = "toast " + (type==="err" ? "err" : "ok");
  el.textContent = msg;
  el.style.display = "block";
  setTimeout(() => (el.style.display = "none"), 3000);
}

export function money(n) {
  const x = Number(n || 0);
  return "$" + x.toFixed(2);
}
