"use strict";
const $ = s => document.querySelector(s), app = $("#app");
const H = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BARBERS = ["Marco","Lukas","Aram"], uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const local = () => !CONFIG.DATABASE_URL, base = () => CONFIG.DATABASE_URL.replace(/\/+$/,"");
const q = () => sessionStorage.getItem("tok") ? "?auth=" + encodeURIComponent(sessionStorage.getItem("tok")) : "";
const ls = (k,d) => { try { return JSON.parse(localStorage.getItem("barber-"+k)) ?? d; } catch { return d; } };
const lset = (k,v) => localStorage.setItem("barber-"+k, JSON.stringify(v));
async function api(path, method="GET", body) {
  await fresh();
  const r = await fetch(`${base()}/${path}.json${q()}`, {method, headers:{"Content-Type":"application/json"}, body: body === undefined ? undefined : JSON.stringify(body)});
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
async function all() {
  if (local()) return ls("bookings", []);
  const [b, d] = await Promise.all([api("bookings"), api("details").catch(() => ({}))]);
  return Object.entries(b || {}).map(([id,v]) => ({id, ...v, ...((d || {})[id] || {})}));
}
async function add(r) {
  if (local()) { const a = ls("bookings", []); a.push({id: uid(), ...r}); return lset("bookings", a); }
  const {date, time, barber, ...info} = r, {name} = await api("bookings", "POST", {date, time, barber});
  await api("details/" + name, "PUT", info);
}
async function del(id) {
  if (local()) return lset("bookings", ls("bookings", []).filter(b => b.id !== id));
  await api("bookings/" + id, "DELETE"); await api("details/" + id, "DELETE").catch(() => {});
}
const getClosed = async () => local() ? ls("closed", []) : ((await api("closed")) || []);
const setClosed = a => local() ? lset("closed", a) : api("closed", "PUT", a);
const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("barber:" + s)))].map(b => b.toString(16).padStart(2,"0")).join("");
async function shrink(file, max, q) {
  const bm = await createImageBitmap(file, {imageOrientation: "from-image"}), k = Math.min(1, max / Math.max(bm.width, bm.height)), c = document.createElement("canvas");
  c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height); bm.close();
  return c.toDataURL("image/jpeg", q);
}
// ---- Firebase Auth (ئیمەیل + پاسۆرد): تنێ خۆوەن دشێت بنڤیسیت و ڕەش بکەت ----
const keep = (t, rt, s) => { sessionStorage.setItem("tok", t); sessionStorage.setItem("rt", rt); sessionStorage.setItem("exp", Date.now() + (+s - 60) * 1000); sessionStorage.setItem("adm", "1"); };
async function signIn(email, password) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${CONFIG.FIREBASE_API_KEY}`, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({email, password, returnSecureToken: true})});
  const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "login failed"); keep(d.idToken, d.refreshToken, d.expiresIn);
}
async function fresh() {
  const rt = sessionStorage.getItem("rt"); if (!rt || Date.now() < +sessionStorage.getItem("exp")) return;
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${CONFIG.FIREBASE_API_KEY}`, {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(rt)}`});
  const d = await r.json(); if (!r.ok) throw new Error(a("session_end")); keep(d.id_token, d.refresh_token, d.expires_in);
}
GS.before = fresh;
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const slots = () => { const r = []; for (let h = 9; h < 19; h++) for (const m of ["00","30"]) r.push(`${String(h).padStart(2,"0")}:${m}`); return r; };

let galSel = new Set(), galShown = 60, data = [], closed = [], gal = [], filter = {date: "", barber: ""};

function loginFb() {
  app.innerHTML = `<div class="box narrow">${langBar()}<h1 class="h">${a("admin")}</h1>${CONFIG.FIREBASE_API_KEY ? "" : `<p class="msg err">${a("need_key")}</p>`}
    <input id="em" type="email" autocomplete="username" placeholder=a("email") aria-label="Email"><input id="pw" type="password" autocomplete="current-password" placeholder=a("password") aria-label="Password">
    <button class="btn full" id="go">${a("login")}</button><p class="msg err" id="m"></p></div>`;
  const go = async () => { try { await signIn($("#em").value.trim(), $("#pw").value); start(); } catch (e) { $("#m").textContent = a("login_fail") + e.message; } };
  $("#go").onclick = go; $("#pw").onkeydown = e => e.key === "Enter" && go();
}
function login() {
  if (!local()) return loginFb();
  const has = !!localStorage.getItem("barber-pin");
  app.innerHTML = `<div class="box narrow">${langBar()}<h1 class="h">${has ? a("admin") : a("make_pin")}</h1>
    <p class="hint">${has ? a("enter_pin") : a("pin_hint")}</p>
    <input id="pin" type="password" inputmode="numeric" autocomplete="${has ? "current-password" : "new-password"}" aria-label="PIN">
    <button class="btn full" id="go">${has ? a("login") : a("save_login")}</button><p class="msg err" id="m"></p></div>`;
  const go = async () => {
    const v = $("#pin").value.trim(), m = $("#m");
    if (v.length < 4) { m.textContent = a("pin_short"); return; }
    const h = await sha(v);
    if (!has) localStorage.setItem("barber-pin", h);
    else if (h !== localStorage.getItem("barber-pin")) { m.textContent = a("pin_wrong"); await new Promise(r => setTimeout(r, 1200)); return; }
    sessionStorage.setItem("adm", "1"); start();
  };
  $("#go").onclick = go; $("#pin").onkeydown = e => e.key === "Enter" && go();
}

async function start() {
  app.innerHTML = `<p class="hint">...</p>`;
  try { [data, closed, gal] = await Promise.all([all(), getClosed(), GS.list().catch(() => [])]); }
  catch (e) { data = []; closed = []; render(a("read_fail", {m: e.message})); return; }
  render();
}

function render(err = "") {
  const today = iso(new Date()), up = data.filter(b => b.date >= today && !isBlock(b));
  const rows = data.filter(b => (!filter.date || b.date === filter.date) && (!filter.barber || b.barber === filter.barber))
    .sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
  const wa = CONFIG.WHATSAPP;
  app.innerHTML = `
  <header class="ah"><h1 class="h">${a("admin")}</h1><div>${langBar()} <a class="btn ghost sm" href="index.html">${a("site")}</a> <button class="btn ghost sm" id="out">${a("logout")}</button></div></header>
  ${err ? `<p class="msg err">${H(err)}</p>` : ""}
  ${local() ? `<p class="note">${a("demo")}</p>` : ""}
  <div class="stats"><div><small>${a("today")}</small><b>${data.filter(b => b.date === today && !isBlock(b)).length}</b></div>
    <div><small>${a("upcoming")}</small><b>${up.length}</b></div>
    <div><small>${a("expected")}</small><b>€${up.reduce((s,b) => s + (+b.total || 0), 0)}</b></div></div>
  <section class="box"><h2>${a("bookings")}</h2>
    <div class="bar"><input type="date" id="fd" value="${filter.date}" aria-label=a("date")><select id="fb"><option value="">${a("all_barbers")}</option>${BARBERS.map(b => `<option ${filter.barber === b ? "selected" : ""}>${b}</option>`).join("")}</select>
    <button class="btn ghost sm" id="fc">${a("clear")}</button></div>
    <div class="rows">${rows.length ? rows.map(b => `<article class="row${b.date < today ? " old" : ""}"><div class="when" dir="ltr"><b>${H(b.time)}</b><small>${H(b.date)}</small></div>
      <div class="who"><strong>${H(b.name || "—")}</strong><span>${H(svcText(b))}</span><small>${H(b.barber)}${b.total ? " · €" + H(b.total) : ""}</small></div>
      <div class="act">${b.phone ? `<a class="btn ghost sm" href="tel:${H(b.phone)}">☎</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/${H(String(b.phone).replace(/\D/g, ""))}">WA</a>` : ""}
      <button class="btn ghost sm" data-del="${H(b.id)}" aria-label=a("cancel_aria")>✕</button></div></article>`).join("") : `<p class="hint">${a("none")}</p>`}</div></section>
  <section class="box"><h2>${a("add_title")}</h2>
    <form id="af" class="grid2"><input type="date" name="date" min="${today}" value="${today}" required><select name="time">${slots().map(t => `<option>${t}</option>`).join("")}</select>
    <select name="barber">${BARBERS.map(b => `<option>${b}</option>`).join("")}</select><input name="name" placeholder=a("ph_name") maxlength="80" required>
    <input name="phone" type="tel" placeholder=a("ph_phone") maxlength="25"><input name="services" placeholder=a("ph_serv") maxlength="80">
    <input name="total" type="number" min="0" placeholder=a("ph_total")><button class="btn" type="submit">${a("add")}</button></form><p class="msg" id="am"></p></section>
  <section class="box"><h2>${a("gal_title")}</h2><p class="hint">${a("gal_hint")}</p>
    <form id="gf" class="grid2"><label class="full">${a("photos_many")}<input type="file" name="img" accept="image/*" multiple required></label>
    <input name="title" placeholder=a("style_name") maxlength="60"><input name="price" type="number" min="0" placeholder=a("price")>
    <input class="full" name="desc" placeholder=a("desc") maxlength="160"><button class="btn" type="submit">${a("upload")}</button></form>
    <progress id="gp" max="1" value="0" hidden></progress><p class="msg" id="gm"></p>
    <div class="bar"><span class="hint">${a("n_photos", {n: gal.length})}</span><button class="btn ghost sm" id="gds">${a("del_sel", {n: galSel.size})}</button><button class="btn ghost sm" id="gda"${gal.length ? "" : " disabled"}>${a("del_all")}</button></div>
    <div class="gadm" id="gadm">${gal.slice(0, galShown).map(g => `<figure class="${galSel.has(g.id) ? "sel" : ""}"><label class="gck"><input type="checkbox" data-sel="${H(g.id)}" ${galSel.has(g.id) ? "checked" : ""} aria-label=a("select_aria")></label><img data-id="${H(g.id)}" alt="${H(g.title)}"><figcaption><strong>${H(g.title)}</strong><small dir="ltr">${g.price ? "€" + H(g.price) : ""}</small></figcaption><button class="btn ghost sm ed" data-gedit="${H(g.id)}" aria-label=a("edit_aria")>✎</button></figure>`).join("") || `<span class="hint">${a("no_photos")}</span>`}</div>
    ${gal.length > galShown ? `<button class="btn ghost" id="gmore">${a("more", {n: gal.length - galShown})}</button>` : ""}</section>
  <section class="box"><h2>${a("closed_title")}</h2><p class="hint">${a("closed_hint")}</p>
    <div class="bar"><input type="date" id="cd" min="${today}"><button class="btn sm" id="ca">${a("close_btn")}</button></div>
    <div class="chips">${closed.slice().sort().map(d => `<button class="chip" data-open="${H(d)}" dir="ltr">${H(d)} ✕</button>`).join("") || `<span class="hint">${a("no_closed")}</span>`}</div></section>
  <section class="box"><h2>${a("settings")}</h2>
    <div class="bar"><input id="np" type="password" inputmode="numeric" placeholder=a("new_pin") aria-label=a("new_pin")><button class="btn ghost sm" id="npb">${a("change_pin")}</button></div>
    <button class="btn ghost" id="csv">${a("csv")}</button><p class="msg" id="sm"></p></section>`;
  const msg = (id, t, ok = true) => { const e = $(id); e.className = "msg " + (ok ? "ok" : "err"); e.textContent = t; };
  const redo = async fn => { try { await fn(); await start(); } catch (e) { render(a("err_prefix") + e.message); } };
  $("#out").onclick = () => { ["adm","tok","rt","exp"].forEach(k => sessionStorage.removeItem(k)); login(); };
  $("#fd").onchange = e => { filter.date = e.target.value; render(); };
  $("#fb").onchange = e => { filter.barber = e.target.value; render(); };
  $("#fc").onclick = () => { filter = {date: "", barber: ""}; render(); };
  app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => confirm(a("confirm_del")) && redo(() => del(b.dataset.del)));
  $("#af").onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), r = Object.fromEntries(f);
    if (data.some(b => b.date === r.date && b.time === r.time && b.barber === r.barber)) return msg("#am", a("slot_taken"), false);
    r.total = r.total ? +r.total : 0; r.created = new Date().toISOString();
    redo(() => add(r));
  };
  GS.lazy($("#gadm"));
  app.querySelectorAll("[data-sel]").forEach(c => c.onchange = () => { c.checked ? galSel.add(c.dataset.sel) : galSel.delete(c.dataset.sel); c.closest("figure").classList.toggle("sel", c.checked); $("#gds").textContent = `${a("del_sel", {n: galSel.size})}`; });
  if ($("#gmore")) $("#gmore").onclick = () => { galShown += 60; render(); };
  app.querySelectorAll("[data-gedit]").forEach(b => b.onclick = () => {
    const g = gal.find(x => x.id === b.dataset.gedit), title = prompt(a("style_prompt"), g.title); if (title === null) return;
    const price = prompt(a("price"), g.price || 0); if (price === null) return;
    redo(() => GS.update(g.id, {title: title.trim().slice(0, 60) || g.title, price: +price || 0}));
  });
  const wipe = async ids => {
    const m = $("#gm"); let done = 0;
    for (let i = 0; i < ids.length; i += 10) { await Promise.all(ids.slice(i, i + 10).map(id => GS.del(id))); done += Math.min(10, ids.length - i); m.className = "msg"; m.textContent = `${done}/${ids.length}`; }
    galSel.clear(); await start();
  };
  const safe = fn => async () => { try { await fn(); } catch (err) { msg("#gm", a("err_prefix") + err.message, false); } };
  $("#gds").onclick = safe(async () => { if (galSel.size && confirm(`${a("confirm_del_sel", {n: galSel.size})}`)) await wipe([...galSel]); });
  $("#gda").onclick = safe(async () => { if (confirm(`${a("confirm_del_all", {n: gal.length})}`) && confirm(a("confirm2"))) await wipe(gal.map(g => g.id)); });
  $("#gf").onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target), files = [...e.target.img.files]; if (!files.length) return;
    const btn = e.target.querySelector("button"), bar = $("#gp"), title = f.get("title").trim(), price = f.get("price") ? +f.get("price") : 0, desc = f.get("desc").trim();
    btn.disabled = true; bar.hidden = false; bar.max = files.length; let ok = 0, fail = 0, last = null;
    const queue = files.slice(), worker = async () => {
      while (queue.length) {
        const file = queue.shift();
        try { const thumb = await shrink(file, 480, .7), photo = await shrink(file, 1280, .82);
          await GS.add({title: title || file.name.replace(/\.[^.]+$/, "").slice(0, 60), price, desc, created: new Date().toISOString()}, thumb, photo); ok++; }
        catch (err) { fail++; last = err; }
        bar.value = ok + fail; msg("#gm", `${ok + fail}/${files.length}`, !fail);
      }
    };
    await Promise.all([worker(), worker(), worker()]); galShown = Math.max(galShown, 60); await start();
    msg("#gm", `✓ ${ok}` + (fail ? ` · ${a("err_prefix")}${fail} (${/quota/i.test(last.name + last.message) ? a("quota") : last.message})` : ""), !fail);
  };
  $("#ca").onclick = () => { const v = $("#cd").value; if (v && !closed.includes(v)) redo(() => setClosed([...closed, v])); };
  app.querySelectorAll("[data-open]").forEach(b => b.onclick = () => redo(() => setClosed(closed.filter(d => d !== b.dataset.open))));
  $("#npb").onclick = async () => { const v = $("#np").value.trim(); if (v.length < 4) return msg("#sm", a("pin_short"), false); localStorage.setItem("barber-pin", await sha(v)); $("#np").value = ""; msg("#sm", a("pin_changed")); };
  $("#csv").onclick = () => {
    const cols = ["date","time","barber","name","phone","services","total"], esc = v => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const out = [cols.join(","), ...data.map(b => cols.map(c => esc(b[c])).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + out], {type: "text/csv"})); a.download = "bookings.csv"; a.click();
  };
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-lang]"); if (!b || !A[b.dataset.lang]) return;
  L = b.dataset.lang; try { localStorage.setItem("lang", L); } catch (_) {} applyLang();
  sessionStorage.getItem("adm") ? render() : login();
});
sessionStorage.getItem("adm") ? start() : login();
