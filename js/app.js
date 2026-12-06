const KU_DAYS=["یەک","دوو","سێ","چار","پێنج","ئینی","شەم"]; // ناڤێن کورت یێن ڕۆژان ب بادینی (٠ = یەکشەمب)
// ============================================================
// app.js — مێشکێ وێبسایتی: هەلبژارتنا خزمەتان، گوهۆڕینا زمان، جهـ گرتن و ناردنا WhatsApp
// ============================================================

// لیستا خزمەتان: [کلیلا ناڤی ژ translations.js ، بها ب یۆرۆ]. ل ڤێرە بها دهێتە گوهۆڕین یان خزمەتەکا نوی دهێتە زێدەکرن
const SV=[["s1",25],["s2",30],["s3",18],["s4",30],["s5",18]];
// گوهۆڕبار: زمانێ نوکە، خزمەتا کارا (ل کارتی)، و خزمەتێن هەلبژارتی (sel)
let lang="ku",active=0,sel=new Set();
try{lang=localStorage.getItem("lang")||"ku";}catch(e){}
// $ = کورتکرنا getElementById ؛ t("کلید") = نڤیسینا کلیلی ب زمانێ نوکە دهێنیت
const $=id=>document.getElementById(id), t=k=>T[lang][k];

// renderPicker: لیستا خزمەتان، کارتێ نیشاندانێ، داخوازی و کۆمێ گشتی ب نوی دکەتەڤە ڕا
function renderPicker(){
  $("list").innerHTML=SV.map(([k,p],i)=>`<li><button type="button" data-i="${i}" class="${sel.has(i)?"on":""}" aria-pressed="${sel.has(i)}"><span class="ck"></span><strong>${t(k)}</strong><em>€${p}</em></button></li>`).join("");
  const [k,p]=SV[active]; $("dn").textContent="0"+(active+1); $("dt").textContent=t(k); $("dd").textContent=t(k+"d"); $("dp").textContent="€"+p;
  const arr=[...sel].sort(); $("items").innerHTML=arr.length?arr.map(i=>`<li><span>${t(SV[i][0])}</span><b>€${SV[i][1]}</b></li>`).join(""):`<li class="empty">${t("empty")}</li>`;
  $("total").textContent="€"+arr.reduce((s,i)=>s+SV[i][1],0);
}
// کلیک ل سەر خزمەتەکێ: دهێتە هەلبژارتن یان ژ هەلبژارتنێ دهێتە دەرئێخستن
$("list").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;active=i;sel.has(i)?sel.delete(i):sel.add(i);renderPicker();});
// ماوس ل سەر خزمەتەکێ (تنێ کۆمپیوتەر): کارتێ لایێ چەپێ وێ خزمەتێ نیشان ددەت
$("list").addEventListener("mouseover",e=>{const b=e.target.closest("button");if(b&&+b.dataset.i!==active){active=+b.dataset.i;const [k,p]=SV[active];$("dn").textContent="0"+(active+1);$("dt").textContent=t(k);$("dd").textContent=t(k+"d");$("dp").textContent="€"+p;}});

// setLang: زمانێ وێبسایتی دگوهۆڕیت. کوردی = ڕاست-بۆ-چەپ (rtl) ، ئینگلیزی/ئەلمانی = چەپ-بۆ-ڕاست (ltr)
function setLang(l){
  lang=l;const h=document.documentElement;h.lang=l;h.dir=l==="ku"?"rtl":"ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const v=T[l][el.dataset.i18n];if(v)el.textContent=v;});
  document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.lang===l));
  const set=SV.map(([k])=>`<span>${t(k)}</span><i>✦</i>`).join(""); $("track").innerHTML=set.repeat(4);
  renderPicker();try{renderSched();}catch(e){}try{localStorage.setItem("lang",l);}catch(e){}
}
// دوگمەیێن زمانی (EN / DE / کوردی) کار دکەن

document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));

// ---- جهـ گرتن و دەمێن ڤالا ----
// دا دەمێن گرتی بۆ هەمی سەردانکەران دیار بن، لینکێ Firebase Realtime Database ل DB_URL دانە.
// ئەگەر ڤالا بیت = دیمۆ: دەمێن گرتی تنێ د ڤی وێبگەڕێ دا دهێنە پاراستن.
// WHATSAPP = ژمارا واتسئاپێ ب بێ + و ب بێ سفرا ئێکێ
const CFG={DB_URL:"",WHATSAPP:"9647508863907"};
// ناڤێن دەلاکان — دڤێت دەلاکەکێ زێدە بکەی؟ ل ڤێرە و ل <select> یا index.html زێدە بکە
const BARBERS=["Marco","Lukas","Aram"];
let booked=[],selDate=null,selTime=null;
const msg=$("msg"),base=()=>CFG.DB_URL.replace(/\/$/,"");
// loadBooked: دەمێن گرتی ژ Firebase (یان ژ localStorage) دخوینیت
async function loadBooked(){try{if(CFG.DB_URL){const r=await fetch(base()+"/bookings.json");const d=await r.json();booked=d?Object.values(d):[];}
  else booked=JSON.parse(localStorage.getItem("bk")||"[]");}catch(e){}}
// saveBooking: جهـ گرتنەکا نوی دپارێزیت (تنێ ڕێکەفت، دەم، دەلاک — چ زانیاریێن کەسی ناهێنە پاراستن)
async function saveBooking(b){try{if(CFG.DB_URL)await fetch(base()+"/bookings.json",{method:"POST",body:JSON.stringify(b)});
  else{booked.push(b);localStorage.setItem("bk",JSON.stringify(booked));}}catch(e){}await loadBooked();renderSched();}
// iso: ڕێکەفتێ دکەتە فۆرماتا ٢٠٢٦-١٢-٠٦ (ب ژمارێن لاتینی)
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
// times: دەمێن ڤالا یێن ڕۆژەکێ — یەکشەمب داخستی، شەمبی هەتا ١٧:٠٠، ڕۆژێن دی هەتا ١٩:٠٠ (هەر نیڤ سەعەتەکێ)
function times(ds){const day=new Date(ds+"T00:00").getDay();if(day===0)return[];const end=day===6?17:19,a=[];
  for(let h=9;h<end;h++)for(const m of["00","30"])a.push(String(h).padStart(2,"0")+":"+m);return a;}
const barber=()=>$("order").barber.value;
// busy: ئەرێ ئەڤ دەمە هاتیە گرتن؟ (ئەگەر هەمی دەلاک یان دەلاکێ هەلبژارتی مژویل بن)
function busy(ds,tm){const rs=booked.filter(b=>b.date===ds&&b.time===tm);return rs.length>=BARBERS.length||(barber()!=="Any"&&rs.some(b=>b.barber===barber()));}
// past: ئەرێ ئەڤ دەمە بوری؟   freeCount: چەند دەمێن ڤالا د ڕۆژەکێ دا مایینە
const past=(ds,tm)=>new Date(ds+"T"+tm)<new Date();
const freeCount=ds=>times(ds).filter(x=>!busy(ds,x)&&!past(ds,x)).length;
// renderSched: ١٤ ڕۆژێن پێشەڕۆ و دەمێن وان دکێشیت (ڤالا / هاتیە گرتن / داخستی)
function renderSched(){
  const days=[];
  for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()+i);days.push(d);}
  if(!selDate||!days.some(d=>iso(d)===selDate)){const f=days.find(d=>d.getDay()!==0&&freeCount(iso(d))>0)||days[0];selDate=iso(f);}
  $("days").innerHTML=days.map(d=>{const ds=iso(d),n=freeCount(ds),off=d.getDay()===0;const wd=lang==="ku"?KU_DAYS[d.getDay()]:d.toLocaleDateString(lang,{weekday:"short"});
    return `<button type="button" class="day${ds===selDate?" on":""}" data-d="${ds}" ${off||!n?"disabled":""}><small>${wd}</small><b>${d.getDate()}</b><small>${off?t("closed"):n+" "+t("free")}</small></button>`;}).join("");
  if(selTime&&(busy(selDate,selTime)||past(selDate,selTime)))selTime=null;
  $("slots").innerHTML=times(selDate).map(x=>{const bz=busy(selDate,x),ps=past(selDate,x);
    return `<button type="button" class="sl${x===selTime?" on":""}${bz?" busy":""}" data-t="${x}" ${bz||ps?"disabled":""}>${x}</button>`;}).join("")||`<p class="empty">${t("closed")}</p>`;
}
// کلیک ل سەر ڕۆژەکێ یان دەمەکێ = هەلبژارتن
$("days").addEventListener("click",e=>{const b=e.target.closest(".day");if(!b)return;selDate=b.dataset.d;selTime=null;renderSched();});
$("slots").addEventListener("click",e=>{const b=e.target.closest(".sl");if(!b||b.disabled)return;selTime=b.dataset.t;renderSched();});
$("order").barber.addEventListener("change",renderSched);
// summary: ڕستا نامەیا WhatsApp ێ ڕێک دکەت (خزمەت، ڕێکەفت، دەم، دەلاک، ناڤ، ژمارە)
function summary(f){return `${t("wa")}: ${[...sel].sort().map(i=>t(SV[i][0])).join(", ")||"-"} | ${selDate} ${selTime||"-"} | ${f.barber.value} | ${f.name.value} | ${f.phone.value}`;}
// ناردنا فۆرمێ: پشکنین (خزمەت، دەم، ناڤ، ژمارە) ← ڤەکرنا WhatsApp ێ ← پاراستنا دەمی ← پاقژکرنا فۆرمێ
$("order").addEventListener("submit",async e=>{e.preventDefault();const f=e.target;
  let bad=!sel.size||!selTime;
  ["name","phone"].forEach(n=>{const x=!f[n].value.trim();f[n].classList.toggle("bad",x);if(x)bad=true;});
  msg.className="msg "+(bad?"err":"ok");
  if(bad){msg.textContent=t("err");return;}
  if(busy(selDate,selTime)){msg.className="msg err";msg.textContent=t("taken");renderSched();return;}
  const text=summary(f),ms=t("ok").replace("{n}",f.name.value).replace("{d}",selDate).replace("{t}",selTime);
  window.open("https://wa.me/"+CFG.WHATSAPP+"?text="+encodeURIComponent(text),"_blank");
  await saveBooking({date:selDate,time:selTime,barber:f.barber.value}); // only date, time and barber are stored, no personal data
  msg.textContent=ms;sel.clear();f.reset();selTime=null;renderPicker();renderSched();});
// دوگمەیا WhatsApp ێ: بێ جهـ گرتن، تنێ نامەیێ ڤەدکەت
$("wa").addEventListener("click",()=>window.open("https://wa.me/"+CFG.WHATSAPP+"?text="+encodeURIComponent(summary($("order"))),"_blank"));
// دەست پێکرن: دەمێن گرتی بخوینە، هەر ٣٠ چرکەیان نوی بکە، ساڵێ ل ژێرەوە بنڤیسە، زمانی دانە
loadBooked().then(renderSched);setInterval(()=>loadBooked().then(renderSched),30000);
$("year").textContent=new Date().getFullYear();setLang(lang);
