import { api } from "../api.js";
import { mountNav, toast, money } from "../ui.js";
import { user } from "../storage.js";

mountNav("cart");

const el = document.querySelector("#cart");

function getCart() {
  try { return JSON.parse(localStorage.getItem("watchshop_cart")||"[]"); } catch { return []; }
}
function setCart(items) {
  localStorage.setItem("watchshop_cart", JSON.stringify(items));
}
function render() {
  const cart = getCart();
  if (!cart.length) {
    el.innerHTML = `<div class="card" style="padding:12px"><div class="muted">Cart is empty.</div></div>`;
    return;
  }
  const total = cart.reduce((s,x)=>s+x.price*x.qty,0);
  el.innerHTML = `
    <table class="table">
      <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr></thead>
      <tbody>
        ${cart.map((x,i)=>`
          <tr>
            <td>
              <div style="font-weight:700">${x.name}</div>
              <div class="muted small">${x.watchId}</div>
            </td>
            <td><input data-i="${i}" class="input qty" type="number" min="1" value="${x.qty}" style="max-width:110px"></td>
            <td>${money(x.price)}</td>
            <td>${money(x.price*x.qty)}</td>
            <td><button data-i="${i}" class="btn danger del">Remove</button></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <div class="row" style="margin-top:10px">
      <div class="pill">Items total: ${money(total)}</div>
      <button id="clear" class="btn">Clear cart</button>
    </div>
  `;

  el.querySelectorAll(".qty").forEach(inp=>{
    inp.addEventListener("change", () => {
      const i = Number(inp.dataset.i);
      const cart = getCart();
      cart[i].qty = Math.max(1, Number(inp.value||1));
      setCart(cart);
      render();
    });
  });
  el.querySelectorAll(".del").forEach(btn=>{
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.i);
      const cart = getCart();
      cart.splice(i,1);
      setCart(cart);
      render();
    });
  });
  const clear = document.querySelector("#clear");
  if (clear) clear.addEventListener("click", () => { setCart([]); render(); });
}

document.querySelector("#checkout").addEventListener("click", async () => {
  try {
    if (!user()) throw new Error("Please login first");
    const cart = getCart();
    if (!cart.length) throw new Error("Cart is empty");

    const shipping = {
      address: document.querySelector("#address").value.trim(),
      city: document.querySelector("#city").value.trim(),
      country: document.querySelector("#country").value.trim(),
      postalCode: document.querySelector("#postal").value.trim()
    };
    if (!shipping.address || !shipping.city || !shipping.country || !shipping.postalCode) {
      throw new Error("Fill shipping fields");
    }

    const payload = {
      items: cart.map(x => ({ watchId: x.watchId, qty: x.qty })),
      shipping
    };
    const order = await api.createOrder(payload);
    setCart([]);
    toast("Order created ✅");
    window.location.href = "./orders.html";
  } catch (e) {
    toast(e.message, "err");
  }
});

render();
