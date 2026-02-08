import { api } from "../api.js";
import { mountNav, toast, money } from "../ui.js";
import { user } from "../storage.js";

mountNav("admin");

const u = user();
const list = document.querySelector("#list");
const stats = document.querySelector("#stats");

if (!u || u.role !== "admin") {
  list.innerHTML = `<div class="card" style="padding:12px"><div class="muted">Admin only. Login as admin@watchshop.test</div></div>`;
  throw new Error("Admin only");
}

function row(w) {
  return `
    <tr>
      <td>
        <div style="font-weight:800">${w.name}</div>
        <div class="muted small">${w.brand} • ${w.movement} • id: ${w._id}</div>
      </td>
      <td>${money(w.price)}</td>
      <td><span class="pill">${w.stock}</span></td>
      <td style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn primary fill" data-id="${w._id}">Fill form</button>
        <button class="btn" data-act="inc" data-id="${w._id}">+1 stock</button>
        <button class="btn" data-act="dec" data-id="${w._id}">-1 stock</button>
      </td>
    </tr>
  `;
}

async function loadList() {
  const res = await api.listWatches("?limit=50&sort=createdAt&order=desc");
  list.innerHTML = `
    <table class="table">
      <thead><tr><th>Watch</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
      <tbody>${res.items.map(row).join("")}</tbody>
    </table>
  `;

  list.querySelectorAll("button.fill").forEach(btn => btn.addEventListener("click", async () => {
    const id = btn.dataset.id;
    const w = await api.getWatch(id);
    document.querySelector("#wid").value = w._id;
    document.querySelector("#name").value = w.name;
    document.querySelector("#brand").value = w.brand;
    document.querySelector("#price").value = w.price;
    document.querySelector("#stock").value = w.stock;
    document.querySelector("#movement").value = w.movement;
    document.querySelector("#gender").value = w.gender;
    document.querySelector("#image").value = w.images?.[0] || "";
    toast("Form filled ✅");
  }));

  list.querySelectorAll("button[data-act]").forEach(btn => btn.addEventListener("click", async () => {
    try {
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      await api.incStock(id, act === "inc" ? 1 : -1);
      toast("Stock updated ✅");
      await loadList();
    } catch (e) { toast(e.message, "err"); }
  }));
}

document.querySelector("#save").addEventListener("click", async () => {
  try {
    const id = document.querySelector("#wid").value.trim();
    const payload = {
      name: document.querySelector("#name").value.trim(),
      brand: document.querySelector("#brand").value.trim(),
      price: Number(document.querySelector("#price").value || 0),
      stock: Number(document.querySelector("#stock").value || 0),
      movement: document.querySelector("#movement").value,
      gender: document.querySelector("#gender").value
    };
    const img = document.querySelector("#image").value.trim();
    if (img) payload.images = [img];

    if (!payload.name || !payload.brand) throw new Error("Name and brand required");

    if (!id) {
      await api.createWatch(payload);
      toast("Created ✅");
    } else {
      await api.updateWatch(id, payload);
      toast("Updated ✅");
    }
    await loadList();
  } catch (e) { toast(e.message, "err"); }
});

document.querySelector("#del").addEventListener("click", async () => {
  try {
    const id = document.querySelector("#wid").value.trim();
    if (!id) throw new Error("Provide watch id");
    await api.deleteWatch(id);
    toast("Deleted ✅");
    await loadList();
  } catch (e) { toast(e.message, "err"); }
});

document.querySelector("#sales").addEventListener("click", async () => {
  try {
    const rows = await api.salesByBrand();
    stats.innerHTML = `
      <table class="table">
        <thead><tr><th>Brand</th><th>Units</th><th>Orders</th><th>Revenue</th></tr></thead>
        <tbody>${rows.map(r=>`
          <tr><td>${r.brand}</td><td>${r.unitsSold}</td><td>${r.orders}</td><td>${money(r.revenue)}</td></tr>
        `).join("")}</tbody>
      </table>
    `;
  } catch (e) { toast(e.message, "err"); }
});

document.querySelector("#top").addEventListener("click", async () => {
  try {
    const rows = await api.topWatches();
    stats.innerHTML = `
      <table class="table">
        <thead><tr><th>Watch</th><th>Brand</th><th>Units</th><th>Revenue</th></tr></thead>
        <tbody>${rows.map(r=>`
          <tr><td>${r.name}</td><td>${r.brand}</td><td>${r.unitsSold}</td><td>${money(r.revenue)}</td></tr>
        `).join("")}</tbody>
      </table>
    `;
  } catch (e) { toast(e.message, "err"); }
});

loadList().catch(e=>toast(e.message,"err"));
