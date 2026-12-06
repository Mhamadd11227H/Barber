// admin-i18n.js — نڤیسینێن پانێلا ئادمین ب سێ زمانان (ku / en / de)
// Admin panel texts in three languages. Language is shared with the public site (localStorage "lang").
"use strict";
const A = {
ku: {
  admin: "ئادمین", email: "ئیمەیل", password: "پاسۆرد", login: "چوونە ژوور", login_fail: "نەشیا بچیە ژوور: ",
  need_key: "FIREBASE_API_KEY د js/config.js دا دانە.", session_end: "دانیشتن بدوماهیک هات. دووبارە بچە ژوور.",
  make_pin: "پینەکێ دروست بکە", enter_pin: "پینا خۆ بنڤیسە.", pin_hint: "ئەڤ پینە تنێ ل ڤی ئامیری دهێتە پاراستن (٤ ژمارە یان زێدەتر).",
  save_login: "پاراستن و چوونە ژوور", pin_short: "پین دڤێت ٤ ژمارە یان زێدەتر بیت.", pin_wrong: "پین نە ڕاستە.",
  read_fail: "نەشیا زانیاریان بخوینیت ({m}). ئەگەر Firebase بکار دئینی، دووبارە بچە ژوور.",
  site: "وێبسایت", logout: "دەرکەفتن",
  demo: "دۆخێ demo: حجز تنێ ل ڤی وێبگەڕی دهێنە پاراستن. بۆ هەمی کەسان، DATABASE_URL د js/config.js دا دانە.",
  today: "ئەمرۆ", upcoming: "داهاتی", expected: "داهاتا چاڤەڕێکری",
  bookings: "لیستا حجزان", date: "بەروار", all_barbers: "هەمی دەلاک", clear: "پاقژکرن", cancel_aria: "ڕەشکرن", none: "چ حجز نینن.",
  add_title: "حجزەکێ زێدە بکە / دەمەکی داخە", ph_name: "ناڤ (یان: داخستی)", ph_phone: "مۆبایل (ئارەزوومەندانە)", ph_serv: "خزمەت (ئارەزوومەندانە)", ph_total: "€ کۆم", add: "زێدەکرن",
  gal_title: "گالێریا ستایلان", gal_hint: "دشێی چەندین وێنە ب جارەکێ هەلبژێری (٢٠٠، ٣٠٠، ٥٠٠ و زێدەتر). ئەگەر ناڤ نەنڤیسی، ناڤێ فایلی دهێتە بکارئینان. وێنە ب خۆ دهێنە بچووککرن.",
  photos_many: "وێنە (چەندان)", style_name: "ناڤێ ستایلی (ئارەزوومەندانە)", price: "نرخ €", desc: "پێناسە (ئارەزوومەندانە)", upload: "دانانا وێنەیان",
  n_photos: "{n} وێنە", del_sel: "ڕەشکرنا هەلبژارتیان ({n})", del_all: "ڕەشکرنا هەمیان", select_aria: "هەلبژارتن", edit_aria: "دەستکاری", no_photos: "هێشتا چ وێنە نینن.", more: "زێدەتر ({n})",
  closed_title: "ڕۆژێن داخستی", closed_hint: "ڕۆژەکێ دیار بکە کو وێبسایت تێدا حجز نەوەرگریت (جەژن، مۆڵەت).", close_btn: "داخستن", no_closed: "چ ڕۆژێن داخستی نینن.",
  settings: "ڕێکخستن", new_pin: "پینا نوی", change_pin: "گوهۆڕینا پینێ", csv: "دابەزاندنا CSV",
  err_prefix: "هەلە: ", confirm_del: "ئەڤ حجزە ڕەش بکەم؟", slot_taken: "ئەڤ دەمە بۆ ڤی دەلاکی هاتیە گرتن.",
  style_prompt: "ناڤێ ستایلی", confirm_del_sel: "{n} وێنە ب تەواوی ڕەش بکەم؟ ناهێنە ڤەگەڕاندن.", confirm_del_all: "هەمی {n} وێنە ب تەواوی ڕەش بکەم؟", confirm2: "دووپاتکرن: ناهێنە ڤەگەڕاندن!",
  quota: "جهێ پاراستنێ پڕ بوو", pin_changed: "پین هاتە گوهۆڕین."
},
en: {
  admin: "Admin", email: "Email", password: "Password", login: "Sign in", login_fail: "Could not sign in: ",
  need_key: "Set FIREBASE_API_KEY in js/config.js.", session_end: "Your session has expired. Please sign in again.",
  make_pin: "Create a PIN", enter_pin: "Enter your PIN.", pin_hint: "This PIN is stored only on this device (4 digits or more).",
  save_login: "Save and sign in", pin_short: "The PIN must be at least 4 digits.", pin_wrong: "Wrong PIN.",
  read_fail: "Could not read the data ({m}). If you use Firebase, please sign in again.",
  site: "Website", logout: "Sign out",
  demo: "Demo mode: bookings are stored only in this browser. To share them with everyone, set DATABASE_URL in js/config.js.",
  today: "Today", upcoming: "Upcoming", expected: "Expected revenue",
  bookings: "Bookings", date: "Date", all_barbers: "All barbers", clear: "Clear", cancel_aria: "Delete", none: "No bookings.",
  add_title: "Add a booking / block a slot", ph_name: "Name (or: Closed)", ph_phone: "Phone (optional)", ph_serv: "Service (optional)", ph_total: "Total €", add: "Add",
  gal_title: "Style gallery", gal_hint: "You can select many photos at once (200, 300, 500 or more). If you leave the name empty, the file name is used. Photos are resized automatically.",
  photos_many: "Photos (many)", style_name: "Style name (optional)", price: "Price €", desc: "Description (optional)", upload: "Upload photos",
  n_photos: "{n} photos", del_sel: "Delete selected ({n})", del_all: "Delete all", select_aria: "Select", edit_aria: "Edit", no_photos: "No photos yet.", more: "More ({n})",
  closed_title: "Closed days", closed_hint: "Pick a day on which the website should not accept bookings (holiday, vacation).", close_btn: "Close", no_closed: "No closed days.",
  settings: "Settings", new_pin: "New PIN", change_pin: "Change PIN", csv: "Download CSV",
  err_prefix: "Error: ", confirm_del: "Delete this booking?", slot_taken: "This time is already booked for this barber.",
  style_prompt: "Style name", confirm_del_sel: "Permanently delete {n} photos? This cannot be undone.", confirm_del_all: "Permanently delete all {n} photos?", confirm2: "Confirm: this cannot be undone!",
  quota: "storage is full", pin_changed: "PIN changed."
},
de: {
  admin: "Admin", email: "E-Mail", password: "Passwort", login: "Anmelden", login_fail: "Anmeldung fehlgeschlagen: ",
  need_key: "Tragen Sie FIREBASE_API_KEY in js/config.js ein.", session_end: "Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.",
  make_pin: "PIN erstellen", enter_pin: "Geben Sie Ihre PIN ein.", pin_hint: "Diese PIN wird nur auf diesem Gerät gespeichert (mindestens 4 Ziffern).",
  save_login: "Speichern und anmelden", pin_short: "Die PIN muss mindestens 4 Ziffern haben.", pin_wrong: "Falsche PIN.",
  read_fail: "Die Daten konnten nicht gelesen werden ({m}). Bei Firebase bitte erneut anmelden.",
  site: "Webseite", logout: "Abmelden",
  demo: "Demo-Modus: Buchungen werden nur in diesem Browser gespeichert. Damit alle sie sehen, tragen Sie DATABASE_URL in js/config.js ein.",
  today: "Heute", upcoming: "Anstehend", expected: "Erwarteter Umsatz",
  bookings: "Buchungen", date: "Datum", all_barbers: "Alle Barber", clear: "Zurücksetzen", cancel_aria: "Löschen", none: "Keine Buchungen.",
  add_title: "Buchung hinzufügen / Zeit sperren", ph_name: "Name (oder: Geschlossen)", ph_phone: "Telefon (optional)", ph_serv: "Leistung (optional)", ph_total: "Summe €", add: "Hinzufügen",
  gal_title: "Style-Galerie", gal_hint: "Sie können viele Fotos auf einmal auswählen (200, 300, 500 und mehr). Ohne Namen wird der Dateiname verwendet. Die Fotos werden automatisch verkleinert.",
  photos_many: "Fotos (mehrere)", style_name: "Style-Name (optional)", price: "Preis €", desc: "Beschreibung (optional)", upload: "Fotos hochladen",
  n_photos: "{n} Fotos", del_sel: "Auswahl löschen ({n})", del_all: "Alle löschen", select_aria: "Auswählen", edit_aria: "Bearbeiten", no_photos: "Noch keine Fotos.", more: "Mehr ({n})",
  closed_title: "Geschlossene Tage", closed_hint: "Wählen Sie einen Tag, an dem die Webseite keine Buchungen annimmt (Feiertag, Urlaub).", close_btn: "Schließen", no_closed: "Keine geschlossenen Tage.",
  settings: "Einstellungen", new_pin: "Neue PIN", change_pin: "PIN ändern", csv: "CSV herunterladen",
  err_prefix: "Fehler: ", confirm_del: "Diese Buchung löschen?", slot_taken: "Diese Zeit ist für diesen Barber bereits gebucht.",
  style_prompt: "Style-Name", confirm_del_sel: "{n} Fotos endgültig löschen? Das kann nicht rückgängig gemacht werden.", confirm_del_all: "Alle {n} Fotos endgültig löschen?", confirm2: "Bestätigung: Das kann nicht rückgängig gemacht werden!",
  quota: "Speicher ist voll", pin_changed: "PIN wurde geändert."
}};
let L = "ku";
try { const s = localStorage.getItem("lang"); if (s && A[s]) L = s; } catch (_) {}
const a = (k, p = {}) => String(A[L][k] ?? A.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => p[x] ?? "");
const BLOCK = ["داخستی", "closed", "geschlossen"], isBlock = b => BLOCK.includes(String(b.name || "").trim().toLowerCase());
const svcText = b => b.svc ? b.svc.split(",").map(k => (typeof T !== "undefined" && (T[L] || {})[k]) || k).join(", ") : (b.services || "");
function applyLang() { document.documentElement.lang = L; document.documentElement.dir = L === "ku" ? "rtl" : "ltr"; document.title = "BARBER — " + a("admin"); }
const langBar = () => `<div class="lang" role="group" aria-label="Language">${[["en","EN"],["de","DE"],["ku","کوردی"]].map(([c, n]) => `<button type="button" data-lang="${c}" aria-pressed="${c === L}" class="${c === L ? "on" : ""}">${n}</button>`).join("")}</div>`;
applyLang();
