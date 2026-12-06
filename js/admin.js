"use strict";
const $ = s => document.querySelector(s), app = $("#app");
const H = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BARBERS = ["Marco","Lukas","Aram"], uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const local = () => !CONFIG.DATABASE_URL, base = () => CONFIG.DATABASE_URL.replace(/\/+$/,"");
const q = () => sessionStorage.getItem("tok") ? "?auth=" + encodeURIComponent(sessionStorage.getItem("tok")) : "";
const ls = (k,d) => { try { return JSON.parse(localStorage.getItem("barber-"+k)) ?? d; } catch { return d; } };
const lset = (k,v) => localStorage.setItem("barber-"+k, JSON.stringify(v));
async function api(path, method="GET", body) {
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
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const slots = () => { const r = []; for (let h = 9; h < 19; h++) for (const m of ["00","30"]) r.push(`${String(h).padStart(2,"0")}:${m}`); return r; };

let data = [], closed = [], filter = {date: "", barber: ""};

function login() {
  const has = !!localStorage.getItem("barber-pin");
  app.innerHTML = `<div class="box narrow"><h1 class="h">${has ? "ئادمین" : "پینەکێ دروست بکە"}</h1>
    <p class="hint">${has ? "پینا خۆ بنڤیسە." : "ئەڤ پینە تنێ ل ڤی ئامیری دهێتە پاراستن (٤ ژمارە یان زێدەتر)."}</p>
    <input id="pin" type="password" inputmode="numeric" autocomplete="${has ? "current-password" : "new-password"}" aria-label="PIN">
    <button class="btn full" id="go">${has ? "چوونە ژوور" : "پاراستن و چوونە ژوور"}</button><p class="msg err" id="m"></p></div>`;
  const go = async () => {
    const v = $("#pin").value.trim(), m = $("#m");
    if (v.length < 4) { m.textContent = "پین دڤێت ٤ ژمارە یان زێدەتر بیت."; return; }
    const h = await sha(v);
    if (!has) localStorage.setItem("barber-pin", h);
    else if (h !== localStorage.getItem("barber-pin")) { m.textContent = "پین نە ڕاستە."; await new Promise(r => setTimeout(r, 1200)); return; }
    sessionStorage.setItem("adm", "1"); start();
  };
  $("#go").onclick = go; $("#pin").onkeydown = e => e.key === "Enter" && go();
}

async function start() {
  app.innerHTML = `<p class="hint">...</p>`;
  try { [data, closed] = await Promise.all([all(), getClosed()]); }
  catch (e) { data = []; closed = []; render(`نەشیا زانیاریان بخوینیت (${e.message}). ئەگەر Firebase بکار دئینی، Token ل ڕێکخستنان بنڤیسە.`); return; }
  render();
}

function render(err = "") {
  const today = iso(new Date()), up = data.filter(b => b.date >= today && b.name !== "داخستی");
  const rows = data.filter(b => (!filter.date || b.date === filter.date) && (!filter.barber || b.barber === filter.barber))
    .sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
  const wa = CONFIG.WHATSAPP;
  app.innerHTML = `
  <header class="ah"><h1 class="h">ئادمین</h1><div><a class="btn ghost sm" href="index.html">وێبسایت</a> <button class="btn ghost sm" id="out">دەرکەفتن</button></div></header>
  ${err ? `<p class="msg err">${H(err)}</p>` : ""}
  ${local() ? `<p class="note">دۆخێ demo: حجز تنێ ل ڤی وێبگەڕی دهێنە پاراستن. بۆ هەمی کەسان، DATABASE_URL د js/config.js دا دانە.</p>` : ""}
  <div class="stats"><div><small>ئەمرۆ</small><b>${data.filter(b => b.date === today).length}</b></div>
    <div><small>داهاتی</small><b>${up.length}</b></div>
    <div><small>داهاتا چاڤەڕێکری</small><b>€${up.reduce((s,b) => s + (+b.total || 0), 0)}</b></div></div>
  <section class="box"><h2>لیستا حجزان</h2>
    <div class="bar"><input type="date" id="fd" value="${filter.date}" aria-label="بەروار"><select id="fb"><option value="">هەمی دەلاک</option>${BARBERS.map(b => `<option ${filter.barber === b ? "selected" : ""}>${b}</option>`).join("")}</select>
    <button class="btn ghost sm" id="fc">پاقژکرن</button></div>
    <div class="rows">${rows.length ? rows.map(b => `<article class="row${b.date < today ? " old" : ""}"><div class="when" dir="ltr"><b>${H(b.time)}</b><small>${H(b.date)}</small></div>
      <div class="who"><strong>${H(b.name || "—")}</strong><span>${H(b.services || "")}</span><small>${H(b.barber)}${b.total ? " · €" + H(b.total) : ""}</small></div>
      <div class="act">${b.phone ? `<a class="btn ghost sm" href="tel:${H(b.phone)}">☎</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/${H(String(b.phone).replace(/\D/g, ""))}">WA</a>` : ""}
      <button class="btn ghost sm" data-del="${H(b.id)}" aria-label="ڕەشکرن">✕</button></div></article>`).join("") : `<p class="hint">چ حجز نینن.</p>`}</div></section>
  <section class="box"><h2>حجزەکێ زێدە بکە / دەمەکی داخە</h2>
    <form id="af" class="grid2"><input type="date" name="date" min="${today}" value="${today}" required><select name="time">${slots().map(t => `<option>${t}</option>`).join("")}</select>
    <select name="barber">${BARBERS.map(b => `<option>${b}</option>`).join("")}</select><input name="name" placeholder="ناڤ (یان: داخستی)" maxlength="80" required>
    <input name="phone" type="tel" placeholder="مۆبایل (ئارەزوومەندانە)" maxlength="25"><input name="services" placeholder="خزمەت (ئارەزوومەندانە)" maxlength="80">
    <input name="total" type="number" min="0" placeholder="€ کۆم"><button class="btn" type="submit">زێدەکرن</button></form><p class="msg" id="am"></p></section>
  <section class="box"><h2>ڕۆژێن داخستی</h2><p class="hint">ڕۆژەکێ دیار بکە کو وێبسایت تێدا حجز نەوەرگریت (جەژن، مۆڵەت).</p>
    <div class="bar"><input type="date" id="cd" min="${today}"><button class="btn sm" id="ca">داخستن</button></div>
    <div class="chips">${closed.slice().sort().map(d => `<button class="chip" data-open="${H(d)}" dir="ltr">${H(d)} ✕</button>`).join("") || `<span class="hint">چ ڕۆژێن داخستی نینن.</span>`}</div></section>
  <section class="box"><h2>ڕێکخستن</h2>
    ${local() ? "" : `<label>Firebase Auth Token<input id="tk" type="password" value="${H(sessionStorage.getItem("tok") || "")}" placeholder="تنێ بۆ ڤێ دانیشتنێ"></label><button class="btn ghost sm" id="tks">پاراستن</button>`}
    <div class="bar"><input id="np" type="password" inputmode="numeric" placeholder="پینا نوی" aria-label="پینا نوی"><button class="btn ghost sm" id="npb">گوهۆڕینا پینێ</button></div>
    <button class="btn ghost" id="csv">دابەزاندنا CSV</button><p class="msg" id="sm"></p></section>`;
  const msg = (id, t, ok = true) => { const e = $(id); e.className = "msg " + (ok ? "ok" : "err"); e.textContent = t; };
  const redo = async fn => { try { await fn(); await start(); } catch (e) { render("هەلە: " + e.message); } };
  $("#out").onclick = () => { sessionStorage.removeItem("adm"); sessionStorage.removeItem("tok"); login(); };
  $("#fd").onchange = e => { filter.date = e.target.value; render(); };
  $("#fb").onchange = e => { filter.barber = e.target.value; render(); };
  $("#fc").onclick = () => { filter = {date: "", barber: ""}; render(); };
  app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => confirm("ئەڤ حجزە ڕەش بکەم؟") && redo(() => del(b.dataset.del)));
  $("#af").onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), r = Object.fromEntries(f);
    if (data.some(b => b.date === r.date && b.time === r.time && b.barber === r.barber)) return msg("#am", "ئەڤ دەمە بۆ ڤی دەلاکی هاتیە گرتن.", false);
    r.total = r.total ? +r.total : 0; r.created = new Date().toISOString();
    redo(() => add(r));
  };
  $("#ca").onclick = () => { const v = $("#cd").value; if (v && !closed.includes(v)) redo(() => setClosed([...closed, v])); };
  app.querySelectorAll("[data-open]").forEach(b => b.onclick = () => redo(() => setClosed(closed.filter(d => d !== b.dataset.open))));
  if ($("#tks")) $("#tks").onclick = () => { sessionStorage.setItem("tok", $("#tk").value.trim()); start(); };
  $("#npb").onclick = async () => { const v = $("#np").value.trim(); if (v.length < 4) return msg("#sm", "پین دڤێت ٤ ژمارە یان زێدەتر بیت.", false); localStorage.setItem("barber-pin", await sha(v)); $("#np").value = ""; msg("#sm", "پین هاتە گوهۆڕین."); };
  $("#csv").onclick = () => {
    const cols = ["date","time","barber","name","phone","services","total"], esc = v => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const out = [cols.join(","), ...data.map(b => cols.map(c => esc(b[c])).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + out], {type: "text/csv"})); a.download = "bookings.csv"; a.click();
  };
}
sessionStorage.getItem("adm") ? start() : login();
