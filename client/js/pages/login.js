import { api } from "../api.js";
import { mountNav, toast } from "../ui.js";
import { setAuth } from "../storage.js";

mountNav("login");

document.querySelector("#login").addEventListener("click", async () => {
  try {
    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#pass").value;
    const data = await api.login({ email, password });
    setAuth(data);
    toast("Logged in ✅");
    window.location.href = "./index.html";
  } catch (e) {
    toast(e.message, "err");
  }
});

document.querySelector("#register").addEventListener("click", async () => {
  try {
    const name = document.querySelector("#rname").value.trim();
    const email = document.querySelector("#remail").value.trim();
    const password = document.querySelector("#rpass").value;
    const data = await api.register({ name, email, password });
    setAuth(data);
    toast("Account created ✅");
    window.location.href = "./index.html";
  } catch (e) {
    toast(e.message, "err");
  }
});
