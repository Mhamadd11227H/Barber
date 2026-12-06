// BARBER booking application
"use strict";

const KU_DAYS = ["یەک", "دوو", "سێ", "چار", "پێنج", "ئینی", "شەم"];
const SERVICES = [["s1",25],["s2",30],["s3",18],["s4",30],["s5",18]];
const BARBERS = ["Marco","Lukas","Aram"];

// CONFIG is defined in js/config.js (shared with admin.html)

const $ = id => document.getElementById(id);
const state = { closed: [], lang: "ku", active: 0, selected: new Set(), booked: [], date: null, time: null };
const t = key => (T[state.lang] && T[state.lang][key]) || T.en[key] || key;
const dbBase = () => CONFIG.DATABASE_URL.replace(/\/+$/, "");
const message = $("msg");

try {
  const savedLanguage = localStorage.getItem("lang");
  if (savedLanguage && T[savedLanguage]) state.lang = savedLanguage;
} catch (_) {}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[ch]);
}

function renderDisplay() {
  const [key, price] = SERVICES[state.active];
  $("dn").textContent = String(state.active + 1).padStart(2, "0");
  $("dt").textContent = t(key);
  $("dd").textContent = t(key + "d");
  $("dp").textContent = `€${price}`;
}

function renderPicker() {
  $("list").innerHTML = SERVICES.map(([key, price], index) => `
    <li><button type="button" data-index="${index}"
      class="${state.selected.has(index) ? "on" : ""}"
      aria-pressed="${state.selected.has(index)}">
      <span class="ck" aria-hidden="true"></span>
      <strong>${escapeHtml(t(key))}</strong><em>€${price}</em>
    </button></li>`).join("");

  renderDisplay();

  const chosen = [...state.selected].sort((a,b) => a-b);
  $("items").innerHTML = chosen.length
    ? chosen.map(i => `<li><span>${escapeHtml(t(SERVICES[i][0]))}</span><b>€${SERVICES[i][1]}</b></li>`).join("")
    : `<li class="empty">${escapeHtml(t("empty"))}</li>`;
  $("total").textContent = `€${chosen.reduce((sum,i) => sum + SERVICES[i][1], 0)}`;
}

$("list").addEventListener("click", event => {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  const index = Number(button.dataset.index);
  state.active = index;
  state.selected.has(index) ? state.selected.delete(index) : state.selected.add(index);
  renderPicker();
});

$("list").addEventListener("pointerover", event => {
  if (event.pointerType === "touch") return;
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  state.active = Number(button.dataset.index);
  renderDisplay();
});

function setLanguage(language) {
  if (!T[language]) return;
  state.lang = language;
  document.documentElement.lang = language;
  if (T[language].doc_title) document.title = T[language].doc_title;
  document.documentElement.dir = language === "ku" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const translated = T[language][element.dataset.i18n];
    if (translated !== undefined) element.textContent = translated;
  });
  document.querySelectorAll(".lang button").forEach(button => {
    const active = button.dataset.lang === language;
    button.classList.toggle("on", active);
    button.setAttribute("aria-pressed", String(active));
  });

  $("wafab").setAttribute("aria-label", t("wa_float"));
  const ticker = SERVICES.map(([key]) =>
    `<span>${escapeHtml(t(key))}</span><i aria-hidden="true">✦</i>`).join("");
  $("track").innerHTML = ticker.repeat(4);
  renderPicker();
  renderSchedule();
  try { localStorage.setItem("lang", language); } catch (_) {}
}

document.querySelectorAll(".lang button").forEach(button =>
  button.addEventListener("click", () => setLanguage(button.dataset.lang)));

function iso(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}
const isClosedDay = dateString => state.closed.includes(dateString);
function times(dateString) {
  if (!dateString || isClosedDay(dateString)) return [];
  const weekday = new Date(`${dateString}T00:00:00`).getDay();
  if (weekday === 0) return [];
  const closingHour = weekday === 6 ? 17 : 19;
  const result = [];
  for (let hour = 9; hour < closingHour; hour++) {
    for (const minute of ["00","30"]) result.push(`${String(hour).padStart(2,"0")}:${minute}`);
  }
  return result;
}
function isPast(dateString, timeString) {
  return new Date(`${dateString}T${timeString}:00`) <= new Date();
}
function bookingsFor(dateString, timeString) {
  return state.booked.filter(booking =>
    booking.date === dateString && booking.time === timeString);
}
function isBusy(dateString, timeString, selectedBarber = $("order").elements.barber.value) {
  const records = bookingsFor(dateString, timeString);
  if (selectedBarber === "Any") return records.length >= BARBERS.length;
  return records.some(record => record.barber === selectedBarber);
}
function availableBarber(dateString, timeString) {
  const occupied = new Set(bookingsFor(dateString, timeString).map(record => record.barber));
  return BARBERS.find(name => !occupied.has(name)) || null;
}
function freeCount(dateString) {
  return times(dateString).filter(time => !isBusy(dateString,time) && !isPast(dateString,time)).length;
}

async function loadBookings() {
  if (!CONFIG.DATABASE_URL) {
    try {
      state.booked = JSON.parse(localStorage.getItem("barber-bookings") || "[]");
      state.closed = JSON.parse(localStorage.getItem("barber-closed") || "[]");
    } catch (_) {
      state.booked = [];
      state.closed = [];
    }
    return;
  }
  try {
    const c = await (await fetch(`${dbBase()}/closed.json`, {cache:"no-store"})).json();
    state.closed = Array.isArray(c) ? c : [];
  } catch (_) {}
  const response = await fetch(`${dbBase()}/bookings.json`, {cache:"no-store"});
  if (!response.ok) throw new Error(`Booking data could not be loaded (${response.status}).`);
  const data = await response.json();
  state.booked = data ? Object.values(data) : [];
}

// Public slot data (date/time/barber) goes to /bookings; customer details go to
// /details/<id>, which your database rules should make readable by the admin only.
async function saveBooking(booking) {
  const {date, time, barber, ...info} = booking;
  if (!CONFIG.DATABASE_URL) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    state.booked.push({id, ...booking});
    localStorage.setItem("barber-bookings", JSON.stringify(state.booked));
    return;
  }
  const response = await fetch(`${dbBase()}/bookings.json`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({date, time, barber})
  });
  if (!response.ok) throw new Error(`Booking could not be saved (${response.status}).`);
  const {name: id} = await response.json();
  fetch(`${dbBase()}/details/${id}.json`, {method:"PUT", headers:{"Content-Type":"application/json"}, body: JSON.stringify(info)}).catch(() => {});
  await loadBookings();
}

function renderSchedule() {
  const dates = [];
  for (let offset = 0; offset < 14; offset++) {
    const date = new Date();
    date.setHours(0,0,0,0);
    date.setDate(date.getDate() + offset);
    dates.push(date);
  }

  if (!state.date || !dates.some(date => iso(date) === state.date)) {
    const firstAvailable = dates.find(date =>
      date.getDay() !== 0 && freeCount(iso(date)) > 0);
    state.date = iso(firstAvailable || dates[0]);
  }

  const daysBox = $("days");
  const keepScroll = daysBox.scrollLeft;
  daysBox.innerHTML = dates.map(date => {
    const dateString = iso(date);
    const count = freeCount(dateString);
    const closed = date.getDay() === 0 || isClosedDay(dateString);
    const weekday = state.lang === "ku"
      ? KU_DAYS[date.getDay()]
      : date.toLocaleDateString(state.lang === "de" ? "de-DE" : "en-US", {weekday:"short"});
    const disabled = closed || count === 0;
    return `<button type="button" class="day${dateString === state.date ? " on" : ""}"
      data-date="${dateString}" ${disabled ? "disabled" : ""}
      aria-pressed="${dateString === state.date}">
      <small>${weekday}</small><b>${date.getDate()}</b>
      <small>${closed ? escapeHtml(t("closed")) : `${count} ${escapeHtml(t("free"))}`}</small>
    </button>`;
  }).join("");
  daysBox.scrollLeft = keepScroll;

  if (state.time && (isBusy(state.date,state.time) || isPast(state.date,state.time))) {
    state.time = null;
  }
  const dayTimes = times(state.date);
  $("slots").innerHTML = dayTimes.length
    ? dayTimes.map(time => {
        const busy = isBusy(state.date,time);
        const past = isPast(state.date,time);
        return `<button type="button" class="sl${time === state.time ? " on" : ""}${busy ? " busy" : ""}"
          data-time="${time}" ${busy || past ? "disabled" : ""}
          aria-pressed="${time === state.time}">${time}</button>`;
      }).join("")
    : `<p class="empty">${escapeHtml(t("closed"))}</p>`;
}

$("days").addEventListener("click", event => {
  const button = event.target.closest("button[data-date]");
  if (!button || button.disabled) return;
  state.date = button.dataset.date;
  state.time = null;
  renderSchedule();
});
$("slots").addEventListener("click", event => {
  const button = event.target.closest("button[data-time]");
  if (!button || button.disabled) return;
  state.time = button.dataset.time;
  renderSchedule();
});
$("order").elements.barber.addEventListener("change", renderSchedule);

function bookingSummary(form, barberName) {
  const serviceNames = [...state.selected].sort((a,b) => a-b)
    .map(index => t(SERVICES[index][0])).join(", ");
  return `${t("wa")}: ${serviceNames} | ${state.date} ${state.time} | ${barberName} | ${form.elements.name.value.trim()} | ${form.elements.phone.value.trim()}`;
}
function hasChoice() {
  return state.selected.size > 0 && Boolean(state.date) && Boolean(state.time);
}
function openWhatsApp(text) {
  const url = `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

$("order").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const phone = form.elements.phone.value.trim();
  const phoneDigits = phone.replace(/[^\d]/g, "");
  const invalidName = !name;
  const invalidPhone = phoneDigits.length < 7;
  form.elements.name.classList.toggle("bad", invalidName);
  form.elements.phone.classList.toggle("bad", invalidPhone);

  if (!state.selected.size || !state.date || !state.time || invalidName || invalidPhone) {
    message.className = "msg err";
    message.textContent = t("err");
    return;
  }

  // Open a blank tab synchronously (before any await) so mobile browsers
  // do not block WhatsApp after the asynchronous database calls.
  const whatsappTab = window.open("about:blank", "_blank");
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  const closeTab = () => { try { if (whatsappTab) whatsappTab.close(); } catch (_) {} };

  try {
    await loadBookings();
  } catch (error) {
    console.error(error);
    closeTab();
    submitButton.disabled = false;
    message.className = "msg err";
    message.textContent = t("save_error") || "Could not check availability. Please try again.";
    return;
  }

  if (isBusy(state.date,state.time) || isPast(state.date,state.time)) {
    closeTab();
    submitButton.disabled = false;
    message.className = "msg err";
    message.textContent = t("taken");
    renderSchedule();
    return;
  }

  const selectedBarber = form.elements.barber.value === "Any"
    ? availableBarber(state.date,state.time)
    : form.elements.barber.value;
  if (!selectedBarber) {
    closeTab();
    submitButton.disabled = false;
    message.className = "msg err";
    message.textContent = t("taken");
    renderSchedule();
    return;
  }

  try {
    await saveBooking({
      date:state.date, time:state.time, barber:selectedBarber, name, phone,
      services:[...state.selected].sort((a,b)=>a-b).map(i=>t(SERVICES[i][0])).join(", "),
      svc:[...state.selected].sort((a,b)=>a-b).map(i=>SERVICES[i][0]).join(","),
      total:[...state.selected].reduce((s,i)=>s+SERVICES[i][1],0), created:new Date().toISOString()
    });
    const confirmation = t("ok")
      .replace("{n}", name).replace("{d}", state.date).replace("{t}", state.time);
    const whatsappUrl = `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(bookingSummary(form, selectedBarber))}`;
    if (whatsappTab) whatsappTab.location.href = whatsappUrl;
    else window.location.href = whatsappUrl; // popup blocked: open in this tab
    message.className = "msg ok";
    message.textContent = confirmation;
    state.selected.clear();
    state.time = null;
    form.reset();
    renderPicker();
    renderSchedule();
  } catch (error) {
    closeTab();
    console.error(error);
    message.className = "msg err";
    message.textContent = t("save_error") || "Your booking could not be saved. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});

$("wa").addEventListener("click", () => {
  const form = $("order");
  if (!hasChoice()) {
    message.className = "msg err";
    message.textContent = t("err");
    return;
  }
  openWhatsApp(bookingSummary(form, form.elements.barber.value === "Any" ? t("any") : form.elements.barber.value));
});

$("wafab").href = `https://wa.me/${CONFIG.WHATSAPP}`;
$("year").textContent = new Date().getFullYear();
setLanguage(state.lang);

// Fetch existing reservations immediately; never wait for the 30-second refresh.
loadBookings().then(renderSchedule).catch(error => {
  console.error("Initial availability load failed:", error);
  message.className = "msg err";
  message.textContent = t("save_error") || "Could not load availability. Please try again.";
});

// Refresh availability while the page remains open.
window.setInterval(async () => {
  try { await loadBookings(); renderSchedule(); }
  catch (error) { console.warn("Availability refresh failed:", error); }
}, 30000);

// Clear validation styling as the visitor edits the fields.
["name","phone"].forEach(field => {
  $("order").elements[field].addEventListener("input", event => event.currentTarget.classList.remove("bad"));
});
