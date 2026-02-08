import { api } from "../api.js";
import { mountNav, toast, money } from "../ui.js";
import { user } from "../storage.js";

mountNav("catalog");

const wrap = document.querySelector("#wrap");
const id = new URLSearchParams(location.search).get("id");

function getCart() {
  try { return JSON.parse(localStorage.getItem("watchshop_cart")||"[]"); } catch { return []; }
}
function setCart(items) {
  localStorage.setItem("watchshop_cart", JSON.stringify(items));
}
function addToCart(watch, qty) {
  const cart = getCart();
  const idx = cart.findIndex(x => x.watchId === watch._id);
  if (idx >= 0) cart[idx].qty += qty;
  else cart.push({ watchId: watch._id, name: watch.name, price: watch.price, qty, image: watch.images?.[0] });
  setCart(cart);
}

function view(w) {
  const img = w.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80&auto=format&fit=crop";
  return `
    <h1 class="h1">${w.name}</h1>
    <div class="muted">${w.brand} • ${w.movement} • ${w.caseMaterial} • ${w.waterResistance}m</div>

    <div class="two" style="margin-top:14px">
      <div class="card">
        <div class="img"><img src="${img}" alt=""></div>
      </div>
      <div class="card" style="padding:12px">
        <div class="row">
          <div>
            <div class="pill">⭐ ${Number(w.avgRating||0).toFixed(1)} (${w.numReviews||0})</div>
            <div class="muted small" style="margin-top:8px">Color: ${w.specs?.color || "black"} • Strap: ${w.specs?.strap || "leather"} • ${w.specs?.caseSize || 40}mm</div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:900;font-size:22px">${money(w.price)}</div>
            <div class="pill">${w.stock} in stock</div>
          </div>
        </div>

        <hr />
        <div class="two">
          <input id="qty" class="input" type="number" min="1" value="1" />
          <button id="add" class="btn primary">Add to cart</button>
        </div>

        <hr />
        <h3 style="margin:0 0 8px">Reviews</h3>
        <div id="reviews"></div>

        <div id="reviewFormWrap"></div>
      </div>
    </div>
  `;
}

function renderReviews(w) {
  const el = document.querySelector("#reviews");
  if (!w.reviews?.length) {
    el.innerHTML = `<div class="muted small">No reviews yet.</div>`;
    return;
  }
  el.innerHTML = w.reviews.slice().reverse().map(r => `
    <div class="toast" style="margin-top:10px">
      <div class="row">
        <div style="font-weight:700">${r.name}</div>
        <div class="pill">⭐ ${r.rating}</div>
      </div>
      <div class="muted small">${new Date(r.createdAt).toLocaleString()}</div>
      <div style="margin-top:6px">${r.comment || ""}</div>
    </div>
  `).join("");
}

function renderReviewForm() {
  const u = user();
  const wrap = document.querySelector("#reviewFormWrap");
  if (!u) {
    wrap.innerHTML = `<div class="muted small">Login to leave a review.</div>`;
    return;
  }
  wrap.innerHTML = `
    <hr />
    <div class="form">
      <div class="two">
        <select id="rating" class="input">
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - OK</option>
          <option value="2">2 - Bad</option>
          <option value="1">1 - Terrible</option>
        </select>
        <button id="sendReview" class="btn primary">Send</button>
      </div>
      <textarea id="comment" class="input" rows="3" placeholder="Comment (optional)"></textarea>
    </div>
  `;
}

let watch = null;

(async () => {
  try {
    if (!id) throw new Error("No id in URL");
    watch = await api.getWatch(id);
    wrap.innerHTML = view(watch);
    renderReviews(watch);
    renderReviewForm();

    document.querySelector("#add").addEventListener("click", () => {
      const qty = Math.max(1, Number(document.querySelector("#qty").value||1));
      addToCart(watch, qty);
      toast("Added to cart ✅");
    });

    const sendBtn = document.querySelector("#sendReview");
    if (sendBtn) {
      sendBtn.addEventListener("click", async () => {
        try {
          const rating = Number(document.querySelector("#rating").value);
          const comment = document.querySelector("#comment").value;
          const updated = await api.addReview(id, rating, comment);
          watch = updated;
          renderReviews(updated);
          toast("Review added ✅");
        } catch (e) { toast(e.message, "err"); }
      });
    }
  } catch (e) {
    toast(e.message, "err");
  }
})();
