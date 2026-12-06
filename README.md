# BARBER website — corrected project

## Run locally

Open the project through a local web server (recommended), with `index.html` as the entry point. The folder layout is important:

- `index.html`
- `css/style.css`
- `js/app.js`
- `js/chair3d.js`
- `js/translations.js`

The Three.js library and Google Fonts are loaded from the internet. If Three.js is unavailable or WebGL is disabled, the rest of the website continues to work without the 3D chair.

## Booking configuration

Open `js/app.js` and edit the `CONFIG` object:

- `DATABASE_URL`: leave empty for a local demo. In that mode, bookings are stored only in the current browser's local storage and are not shared with other visitors.
- `WHATSAPP`: enter the business WhatsApp number in international format, digits only, without `+`.

For shared live bookings, configure a Firebase Realtime Database URL and secure its database rules. Do not make a production booking database publicly writable. A production deployment should also use a trusted server-side atomic reservation operation (or Firebase transaction/Cloud Function) to prevent two visitors from booking the same barber and time at exactly the same moment. The front-end checks availability and reports failed database requests, but a browser-only check cannot guarantee race-free reservations.

## Notes

- Existing sample business details (Berlin address, email, barbers, prices, opening hours and WhatsApp number) were preserved. Replace any sample details that are not your real business information.
- Appointment selection, service totals, language switching, date/time display and the 3D canvas layout were reviewed and corrected.
