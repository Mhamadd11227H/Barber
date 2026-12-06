// gallery.js — گالێریا ستایلان ل سەر وێبسایتی (وێنەیێن بچووک دەمێ دیار دبن دهێنە ئینان)
(async function () {
  const sec = document.getElementById("gallery"), box = document.getElementById("gal"), dlg = document.getElementById("glb");
  if (!sec || !box || typeof GS === "undefined") return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let items = [];
  try { items = await GS.list(); } catch (e) { console.warn("Gallery load failed:", e); }
  if (!items.length) return;
  sec.hidden = false;
  const nav = document.getElementById("navgal"); if (nav) nav.hidden = false;
  box.innerHTML = items.map((g, i) => `<button type="button" class="gcard" data-i="${i}" aria-label="${esc(g.title)}">
    <img data-id="${esc(g.id)}" alt="${esc(g.title)}" decoding="async">
    <span class="gi"><strong>${esc(g.title)}</strong>${g.price ? `<em>€${esc(g.price)}</em>` : ""}</span></button>`).join("");
  GS.lazy(box);
  box.addEventListener("click", async e => {
    const b = e.target.closest(".gcard"); if (!b || !dlg || !dlg.showModal) return;
    const g = items[+b.dataset.i], im = dlg.querySelector("img"), token = g.id;
    im.src = b.querySelector("img").src || ""; im.alt = g.title;
    dlg.querySelector("h3").textContent = g.title;
    dlg.querySelector("b").textContent = g.price ? `€${g.price}` : "";
    dlg.querySelector("p").textContent = g.desc || "";
    dlg.showModal();
    try { const full = await GS.photo(token); if (full && dlg.open && dlg.querySelector("h3").textContent === g.title) im.src = full; } catch (_) {}
  });
  if (dlg) dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-x]")) dlg.close(); });
})();
