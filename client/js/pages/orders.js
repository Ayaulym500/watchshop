import { api } from "../api.js";
import { mountNav, toast, money } from "../ui.js";
import { user } from "../storage.js";

mountNav("orders");

const el = document.querySelector("#orders");

function card(o) {
  return `
    <div class="card" style="padding:12px;margin-top:12px">
      <div class="row">
        <div>
          <div style="font-weight:800">Order</div>
          <div class="muted small">${o._id}</div>
        </div>
        <div class="pill">${o.status}</div>
      </div>
      <div class="muted small" style="margin-top:6px">${new Date(o.createdAt).toLocaleString()}</div>
      <hr />
      <div class="muted small">Items: ${o.items.length} • Total: <b>${money(o.totals.grandTotal)}</b></div>
      <div class="muted small">Ship to: ${o.shipping.city}, ${o.shipping.country}</div>
    </div>
  `;
}

(async () => {
  try {
    if (!user()) {
      el.innerHTML = `<div class="card" style="padding:12px"><div class="muted">Please login to see your orders.</div></div>`;
      return;
    }
    const orders = await api.myOrders();
    el.innerHTML = orders.length ? orders.map(card).join("") : `<div class="card" style="padding:12px"><div class="muted">No orders yet.</div></div>`;
  } catch (e) {
    toast(e.message, "err");
  }
})();
