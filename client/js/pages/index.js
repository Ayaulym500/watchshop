import { api } from "../api.js";
import { mountNav, toast, money } from "../ui.js";

mountNav("catalog");

const grid = document.querySelector("#grid");
const pager = document.querySelector("#pager");
const brandSel = document.querySelector("#brand");

let page = 1;
let pages = 1;

function qs(params) {
  const s = new URLSearchParams(params);
  const str = s.toString();
  return str ? "?" + str : "";
}

async function loadBrands() {
  // quick way: load first 50, then extract brands
  const res = await api.listWatches(qs({ limit: 50 }));
  const brands = [...new Set(res.items.map(x => x.brand))].sort();
  brandSel.innerHTML = `<option value="">All brands</option>` + brands.map(b => `<option value="${b}">${b}</option>`).join("");
}

function card(w) {
  const img = w.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80&auto=format&fit=crop";
  return `
    <div class="card">
      <div class="img"><img src="${img}" alt=""></div>
      <div class="content">
        <div class="row">
          <div>
            <div style="font-weight:700">${w.name}</div>
            <div class="muted small">${w.brand} • ${w.movement} • ${w.specs?.caseSize || 40}mm</div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:800">${money(w.price)}</div>
            <div class="pill">${w.stock} in stock</div>
          </div>
        </div>
        <hr />
        <div class="row">
          <div class="muted small">⭐ ${Number(w.avgRating||0).toFixed(1)} (${w.numReviews||0})</div>
          <a class="btn primary" href="./product.html?id=${w._id}">Open</a>
        </div>
      </div>
    </div>
  `;
}

async function load() {
  const params = {
    page,
    limit: 8,
    search: document.querySelector("#search").value.trim() || undefined,
    brand: document.querySelector("#brand").value || undefined,
    movement: document.querySelector("#movement").value || undefined,
    minPrice: document.querySelector("#minPrice").value || undefined,
    maxPrice: document.querySelector("#maxPrice").value || undefined,
    sort: document.querySelector("#sort").value,
    order: document.querySelector("#sort").value === "price" ? "asc" : "desc"
  };

  Object.keys(params).forEach(k => params[k] === undefined && delete params[k]);

  const res = await api.listWatches(qs(params));
  pages = res.pages;
  grid.innerHTML = res.items.map(card).join("");
  pager.textContent = `Page ${res.page} / ${res.pages} — total ${res.total}`;
}

document.querySelector("#apply").addEventListener("click", () => { page = 1; load().catch(e=>toast(e.message,"err")); });
document.querySelector("#reset").addEventListener("click", () => {
  document.querySelector("#search").value = "";
  document.querySelector("#brand").value = "";
  document.querySelector("#movement").value = "";
  document.querySelector("#minPrice").value = "";
  document.querySelector("#maxPrice").value = "";
  document.querySelector("#sort").value = "createdAt";
  page = 1;
  load().catch(e=>toast(e.message,"err"));
});

document.querySelector("#prev").addEventListener("click", () => {
  if (page > 1) { page--; load().catch(e=>toast(e.message,"err")); }
});
document.querySelector("#next").addEventListener("click", () => {
  if (page < pages) { page++; load().catch(e=>toast(e.message,"err")); }
});

(async () => {
  try {
    await loadBrands();
    await load();
  } catch (e) {
    toast(e.message, "err");
  }
})();
