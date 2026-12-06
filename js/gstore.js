// gstore.js — پاراستنا وێنەکان (هاوبەش د ناڤبەرا ئادمین و وێبسایتی دا)
// هەر وێنەکێ سێ پارچە هەنە: زانیاری (ناڤ/نرخ) ل /gallery، وێنەیا بچووک ل /thumbs، وێنەیا مەزن ل /photos.
// وێبسایت تنێ زانیاریان دخوینیت، و وێنەیا بچووک تنێ دەمێ دیار دبیت؛ وێنەیا مەزن تنێ ب کلیککرنێ. ژ ڤێ چەندین سەد وێنە لەز دمینن.
// ڕەشکرن: هەر سێ پارچە ژ داتابەیسێ ب تەواوی دهێنە ژێبرن.
"use strict";
const GS = (() => {
  const local = () => !CONFIG.DATABASE_URL, base = () => CONFIG.DATABASE_URL.replace(/\/+$/, "");
  const cache = new Map(); let hook = async () => {};
  const db = () => new Promise((res, rej) => { const r = indexedDB.open("barber-gallery", 1); r.onupgradeneeded = () => r.result.createObjectStore("g", {keyPath: "id"}); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const run = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction("g", mode), q = fn(t.objectStore("g")); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); };
  const fx = async (p, m = "GET", b) => {
    await hook(); const t = sessionStorage.getItem("tok");
    const r = await fetch(`${base()}/${p}.json${t ? "?auth=" + encodeURIComponent(t) : ""}`, {method: m, headers: {"Content-Type": "application/json"}, body: b === undefined ? undefined : JSON.stringify(b), cache: "no-store"});
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  };
  return {
    set before(f) { hook = f; },
    async list() {
      let a;
      if (local()) { a = await run("readonly", s => s.getAll()); a.forEach(g => cache.set(g.id, g)); a = a.map(({photo, thumb, ...m}) => m); }
      else a = Object.entries((await fx("gallery")) || {}).map(([id, v]) => ({id, ...v}));
      return a.sort((x, y) => (y.created || "").localeCompare(x.created || ""));
    },
    async thumb(id) { return local() ? cache.get(id)?.thumb : fx("thumbs/" + id); },
    async photo(id) { return local() ? (await run("readonly", s => s.get(id)))?.photo : fx("photos/" + id); },
    async add(meta, thumb, photo) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      if (local()) return run("readwrite", s => s.put({id, ...meta, thumb, photo}));
      const {name} = await fx("gallery", "POST", meta);
      try { await Promise.all([fx("thumbs/" + name, "PUT", thumb), fx("photos/" + name, "PUT", photo)]); }
      catch (e) { await this.del(name).catch(() => {}); throw e; }
    },
    update(id, meta) {
      if (local()) return run("readwrite", s => { const q = s.get(id); q.onsuccess = () => s.put({...q.result, ...meta}); return q; });
      return fx("gallery/" + id, "PATCH", meta);
    },
    del(id) { cache.delete(id); return local() ? run("readwrite", s => s.delete(id)) : Promise.all(["gallery/", "thumbs/", "photos/"].map(p => fx(p + id, "DELETE"))); },
    lazy(root) {
      const io = new IntersectionObserver(es => es.forEach(async e => {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        try { e.target.src = (await GS.thumb(e.target.dataset.id)) || ""; } catch (_) {}
      }), {rootMargin: "400px"});
      root.querySelectorAll("img[data-id]:not([src])").forEach(i => io.observe(i));
    }
  };
})();
