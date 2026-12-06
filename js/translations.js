// ============================================================
// translations.js — هەمی نڤیسینێن وێبسایتی ب سێ زمانان (ئینگلیزی، ئەلمانی، کوردی بادینی)
// هەر کلیلەک (وەک hero_a) د HTML دا ب data-i18n هاتیە بەستن، و app.js نڤیسینا وێ ژ ڤێرە وەردگریت.
// دڤێت نڤیسینەکێ بگوهۆڕی؟ تنێ نڤیسینا ناڤ ""  بگوهۆڕە، کلیلی نەگوهۆڕە.
// {n} {d} {t} د نامەیا سوپاسیێ دا = ناڤ، ڕێکەفت، دەم (خۆ ب خۆ دهێنە گوهۆڕین)
// ============================================================
const T={
en:{nav_services:"Services",free:"free",lg_free:"Free",lg_busy:"Booked",taken:"This time was just booked. Please pick another.",save_error:"We could not save the booking. Please try again.",nav_story:"Story",nav_visit:"Visit",nav_book:"Book",hero_a:"Precision that",hero_b:"transforms.",
hero_lead:"Modern cuts, shaped beards and hot-towel care for the way you want to look.",hero_cta:"Book a chair",hero_cta2:"See services",tag:"Cut · Beard · Style",
serv_title:"Build your visit",serv_hint:"Tap the services you want. They are added to your order.",
s1:"Classic cut",s1d:"Scissor or clipper cut with wash and style.",s2:"Skin fade",s2d:"A clean blend from skin, finished with a razor line.",s3:"Beard trim",s3d:"Shape, taper and hot towel.",s4:"Hot-towel shave",s4d:"Straight razor, warm lather and balm.",s5:"Kids cut",s5d:"Under 12. Patient, quick and tidy.",
order_title:"Your order",empty:"Nothing added yet. Tap a service.",total:"Total",f_barber:"Barber",any:"Anyone",f_date:"Date",f_time:"Time",f_name:"Name",f_phone:"Phone",f_submit:"Book now",
err:"Please choose a service and a free time, then enter your name and phone.",ok:"Thank you, {n}! {d} at {t} is reserved. Send the WhatsApp message that just opened to confirm.",wa:"Hello! I would like to book",
story_title:"How we got here",y1:"The first chair",y1d:"2012. One chair, one mirror and a waiting list from day one.",y2:"Precision fades",y2d:"2015. We trained for the clean blend and never stopped.",y3:"The full house",y3d:"2019. Three barbers, a bigger shop and regulars from every street.",y4:"Today",y4d:"Calm chairs, sharp results and time for every client.",
visit_title:"Visit us",addr:"Address",hours:"Opening hours",contact:"Contact",d1:"Mon – Fri",d2:"Saturday",d3:"Sunday",closed:"Closed",imprint:"Imprint",privacy:"Privacy"},
de:{nav_services:"Leistungen",free:"frei",lg_free:"Frei",lg_busy:"Belegt",taken:"Dieser Termin wurde gerade gebucht. Bitte wählen Sie einen anderen.",save_error:"Die Buchung konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.",nav_story:"Story",nav_visit:"Besuch",nav_book:"Termin",hero_a:"Präzision, die",hero_b:"verwandelt.",
hero_lead:"Moderne Schnitte, geformte Bärte und Pflege mit heißem Tuch, für den Look, den Sie wollen.",hero_cta:"Termin buchen",hero_cta2:"Leistungen ansehen",tag:"Schnitt · Bart · Style",
serv_title:"Stellen Sie Ihren Besuch zusammen",serv_hint:"Tippen Sie auf die gewünschten Leistungen. Sie landen in Ihrer Bestellung.",
s1:"Klassischer Schnitt",s1d:"Schere oder Maschine, mit Waschen und Styling.",s2:"Skin Fade",s2d:"Sauberer Übergang bis auf die Haut, mit Rasierlinie.",s3:"Bartpflege",s3d:"Formen, Konturen und heißes Tuch.",s4:"Rasur mit heißem Tuch",s4d:"Rasiermesser, warmer Schaum und Balsam.",s5:"Kinderschnitt",s5d:"Unter 12. Geduldig, schnell und sauber.",
order_title:"Ihre Bestellung",empty:"Noch nichts gewählt. Tippen Sie auf eine Leistung.",total:"Summe",f_barber:"Barber",any:"Egal",f_date:"Datum",f_time:"Uhrzeit",f_name:"Name",f_phone:"Telefon",f_submit:"Jetzt buchen",
err:"Bitte Leistung und freie Uhrzeit wählen, dann Name und Telefon eingeben.",ok:"Danke, {n}! {d} um {t} Uhr ist reserviert. Senden Sie die geöffnete WhatsApp-Nachricht zur Bestätigung.",wa:"Hallo! Ich möchte buchen",
story_title:"So kamen wir hierher",y1:"Der erste Stuhl",y1d:"2012. Ein Stuhl, ein Spiegel und vom ersten Tag an eine Warteliste.",y2:"Präzise Fades",y2d:"2015. Wir trainierten für den sauberen Übergang und hörten nie auf.",y3:"Volles Haus",y3d:"2019. Drei Barber, ein größerer Laden und Stammkunden aus jeder Straße.",y4:"Heute",y4d:"Ruhige Stühle, scharfe Ergebnisse und Zeit für jeden Kunden.",
visit_title:"Besuchen Sie uns",addr:"Adresse",hours:"Öffnungszeiten",contact:"Kontakt",d1:"Mo – Fr",d2:"Samstag",d3:"Sonntag",closed:"Geschlossen",imprint:"Impressum",privacy:"Datenschutz"},
// ---- کوردی بادینی (ku) — ئەڤە زمانێ بنەڕەتە ----
ku:{nav_services:"خزمەت",free:"ڤالا",lg_free:"ڤالا",lg_busy:"هاتیە گرتن",taken:"ئەڤ دەمە نوکە هاتە گرتن. ب خاترێ تە دەمەکێ دی هەلبژێرە.",save_error:"جهگرتن نەهاتە پاراستن. ب خاترێ تە جارەکا دی هەوڵ بدە.",nav_story:"چیرۆک",nav_visit:"سەردان",nav_book:"جهـ بگرە",hero_a:"وردکارییەک یا",hero_b:"تە دگوهۆڕیت.",
hero_lead:"برینێن مودێرن، شێوەدانا ریشی و ڕاگرتنا ب لیفکا گەرم، وەکی تە دڤێت.",hero_cta:"کورسیەکێ بگرە",hero_cta2:"خزمەتێن مە ببینە",tag:"مو · ریش · ستایل",
serv_title:"سەردانا خۆ دروست بکە",serv_hint:"پەنجەیێ بدە سەر خزمەتێن تە دڤێن. دێ چنە د داخوازیا تە دا.",
s1:"برینا مووی یا کلاسیک",s1d:"مقەس یان ماکینە، دگەل شووشتن و ڕێکخستنێ.",s2:"سکین فەید",s2d:"تێکەلبوونەکا پاقژ ژ پێستی ڤە، ب هێلا ڕەزەرێ.",s3:"ڕێکخستنا ریشی",s3d:"شێوەدان، کورتکرن و لیفکا گەرم.",s4:"ریشتاشین ب لیفکا گەرم",s4d:"تیغا ڕەزەرێ، کەفا گەرم و بەلسەم.",s5:"برینا زاڕۆکان",s5d:"کێمتر ژ ١٢ سالان. ب سەبر و ب لەز.",
order_title:"داخوازیا تە",empty:"هێشتا چ نینە. خزمەتەکێ هەلبژێرە.",total:"کۆمێ گشتی",f_barber:"دەلاک",any:"هەر کەسەک",f_date:"بەروار",f_time:"دەم",f_name:"ناڤ",f_phone:"ژمارا مۆبایلێ",f_submit:"نوکە جهـ بگرە",
err:"ب خاترێ تە خزمەتەکێ و دەمەکێ ڤالا هەلبژێرە، پاشی ناڤ و ژمارا مۆبایلێ بنڤیسە.",ok:"سوپاس {n}! {d} سەعەت {t} هاتە گرتن. نامەیا WhatsApp ێ یا هاتیە ڤەکرن بهنێرە ژبۆ پشتڕاستکرنێ.",wa:"سلاڤ! ئەز دڤێم جهەکی بگرم",
story_title:"ئەم چەوا گەهشتینە ڤێرێ",y1:"کورسیا ئێکێ",y1d:"٢٠١٢. کورسیەک، ئاڤێنەک و لیستەیەکا ڕاوەستانێ ژ ڕۆژا ئێکێ ڤە.",y2:"فەیدا وردکاری",y2d:"٢٠١٥. مە بۆ تێکەلبوونا پاقژ ڕاهێنان کر و چ جارا ڕانەوەستاین.",y3:"خانیێ پڕ ژ کڕیاران",y3d:"٢٠١٩. سێ دەلاک، دوکانەکا مەزنتر و کڕیارێن بەردەوام ژ هەمی کۆلانان.",y4:"ئەڤرۆ",y4d:"کورسیێن ئارام، ئەنجامێن تیژ و دەم بۆ هەر کڕیارەکی.",
visit_title:"سەردانا مە بکە",addr:"ناڤونیشان",hours:"دەمێن کارکرنێ",contact:"پەیوەندی",d1:"دووشەمب – ئینی",d2:"شەمبی",d3:"یەکشەمب",closed:"داخستی",imprint:"زانیاریێن یاسایی",privacy:"پاراستنا نهێنیێ"}};
