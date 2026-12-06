# BARBER website — corrected project

## Run locally

Open the project through a local web server (recommended), with `index.html` as the entry point. The folder layout is important:

- `index.html`
- `css/style.css`
- `js/app.js`
- `js/chair3d.js`
- `js/translations.js`
- `js/config.js` (DATABASE_URL and WHATSAPP now live here)
- `admin.html` + `js/admin.js` (owner panel)

The Three.js library and Google Fonts are loaded from the internet. If Three.js is unavailable or WebGL is disabled, the rest of the website continues to work without the 3D chair.

## Booking configuration

Open `js/config.js` and edit the `CONFIG` object:

- `DATABASE_URL`: leave empty for a local demo. In that mode, bookings are stored only in the current browser's local storage and are not shared with other visitors.
- `WHATSAPP`: enter the business WhatsApp number in international format, digits only, without `+`.

For shared live bookings, configure a Firebase Realtime Database URL and secure its database rules. Do not make a production booking database publicly writable. A production deployment should also use a trusted server-side atomic reservation operation (or Firebase transaction/Cloud Function) to prevent two visitors from booking the same barber and time at exactly the same moment. The front-end checks availability and reports failed database requests, but a browser-only check cannot guarantee race-free reservations.

## Notes

- Existing sample business details (Berlin address, email, barbers, prices, opening hours and WhatsApp number) were preserved. Replace any sample details that are not your real business information.
- Appointment selection, service totals, language switching, date/time display and the 3D canvas layout were reviewed and corrected.

## Admin panel (`admin.html`)

The admin panel speaks Kurdish (Badini), English and German. Use the EN / DE / کوردی buttons; the choice is shared with the public site. Texts live in `js/admin-i18n.js`. To block a slot, add a booking named `Closed` (or `Geschlossen` / `داخستی`); such entries are not counted as customers.

Open `/admin.html`. The first visit asks you to create a PIN (stored hashed on that device only). The panel lists bookings with filters, calls/WhatsApps customers, deletes bookings, adds manual bookings or blocks a slot, closes whole days (holidays), changes the PIN and exports a CSV.

- Without `DATABASE_URL` everything is demo-only in one browser.
- With Firebase: public slots go to `/bookings`, customer name/phone go to `/details`, closed days to `/closed`. Set rules so `/bookings` and `/closed` are publicly readable, `/details` is readable/writable only with auth, and `/bookings`+`/details` deletes need auth. Paste your Firebase auth token in the admin Settings box. The PIN is only a convenience lock in the browser; real protection comes from the database rules.
- The team, FAQ and payment texts are samples: edit them in `js/translations.js`.

## Style gallery (hundreds of photos)

In `admin.html` > "گالێریا ستایلان" select **many photos at once** (200, 300, 500+). Each photo is resized in the browser into a small thumbnail (480px) and a large photo (1280px). The public site only downloads the small thumbnails of photos that scroll into view, and the large photo only when a visitor taps it, so the page stays fast even with 500+ photos. You can edit name/price (✎), select several photos and delete them, or delete all. Deleting removes the info, thumbnail and large photo from the database completely, so nothing is left using space.

### Required for GitHub Pages: Firebase (free Spark plan)

GitHub Pages is static hosting, so shared photos and bookings need a database. Without `DATABASE_URL` everything stays only in the browser of the person who added it (visitors will see nothing).

1. Go to console.firebase.google.com, create a project, add a **Web app** and copy its **apiKey**.
2. Build > **Realtime Database** > Create database. Copy its URL.
3. Build > **Authentication** > Sign-in method > enable **Email/Password**, then add one user (the owner's email and a strong password).
4. Realtime Database > **Rules**: paste the contents of `firebase-rules.json` and Publish.
5. In `js/config.js` set `DATABASE_URL` (no trailing slash needed) and `FIREBASE_API_KEY`.
6. Push to GitHub. `admin.html` now asks for the owner's email and password; only that account can upload, edit or delete.

Capacity: the free plan has 1 GB storage and 10 GB/month downloads. A typical phone photo becomes about 100-200 KB, so 500 photos is roughly 75 MB. Never share the owner's password; the Firebase apiKey itself is safe to publish.
