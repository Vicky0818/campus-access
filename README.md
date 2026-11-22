# Campus Access

A React PWA prototype for recording access barriers around a campus. Records are observations, not official maintenance reports. Nothing is automatically submitted to campus staff.

## Features

- Create, read, update and delete records with titles, descriptions, categories and observed status.
- IndexedDB stores records, JPEG photo Blobs and coordinates on the device; UI reports success only after transaction completion.
- Live camera capture via `getUserMedia`, with a file picker fallback. Captured/imported images are resized to at most 1280 px and compressed to JPEG.
- Geolocation with permission/error handling, accuracy and capture time. Manual location descriptions remain available if GPS fails.
- Search, status filters, text report and separate photo export.
- Installable manifest and production service worker; cache the app shell for offline access after the first successful online visit.
- English, mobile-first interface with visible labels, feedback and keyboard focus styling.

## Run locally

Use Node.js LTS compatible with the installed Vite version (developed with Node 26.13.1 and npm 11.20.0).

```sh
npm ci
npm run dev
```

On Windows PowerShell you can use `npm.cmd` instead of `npm`. Open the Local URL shown in the terminal. The development server does not register the production service worker.

## Check and build

```sh
npm test
npm run lint
npm run build
npm run preview -- --host 127.0.0.1
```

Open the preview URL (normally http://localhost:4173). Wait for "App cached for offline use". Do not confuse the dev port with the production-preview port: browser storage is separate for each origin.

## Deployment and iPhone

Deploy the contents of `dist` to the root of an HTTPS static site (e.g. Netlify or Vercel). Build command: `npm run build`; output directory: `dist`. A subdirectory deployment requires changes to the manifest, asset URLs and service-worker scope; it is not configured here.

On iPhone use Safari to open the HTTPS address, visit online once, then Share → Add to Home Screen. If present, enable "Open as Web App". Allow camera/location only when testing those features. An HTTP LAN address such as http://192.168.x.x:5173 is not a substitute for HTTPS for device APIs or PWA installation. Desktop localhost belongs to the desktop, not the phone.

## Data and limitations

IndexedDB is device/browser/origin-specific. Clearing site data, private browsing or storage eviction can remove data. Export important records. The app does not offer cloud sync, user accounts, cross-device backups, an official campus receiver or an emergency service. Text export contains attached coordinates; photo export is separate. Use one tab when editing records; cross-tab conflict resolution is not implemented. Capturing location requires a usable device location service and may fail indoors or offline. Offline camera capture depends on browser/device support.

Database: `campus-access`, version 1, object store `barriers`, keyPath `id`. React state holds the current displayed list; IndexedDB is the persistent copy. Service-worker Cache Storage holds static application files, not report records.

## Structure and learning

- `src/App.jsx`: orchestrates form, list, details and async CRUD.
- `src/lib/storage.js`: IndexedDB transactions.
- `src/lib/records.js`: validation, filtering and report export.
- `src/components/Photo.jsx`: camera lifecycle, image compression and Blob preview.
- `src/components/LocationInput.jsx`: coordinates, permission results and cancellation.
- `src/components/AppStatus.jsx`: install prompt, offline readiness, updates and privacy explanation.
- `vite.config.js`: generates a versioned service worker from built assets.
- `docs/CORE-CODE-GUIDE.md`: Chinese explanation and presentation practice.
- `docs/TEST-RESULTS.md`: distinguish verified results from device checks still pending.
- `docs/SUBMISSION-PLAN.md`: remaining coursework and demonstration plan.

## Development provenance

The initial skeleton was generated with create-vite. The student edited the starter and practised state changes. The CRUD implementation and subsequent persistence/device/PWA implementation were AI-assisted/generated with OpenAI Codex, with code explanations and testing support. The student reported that the lecturer permits AI assistance when understood; this is the student's report, not independent written verification. The formal sheet previously reviewed marked Restricted. Retain the actual assistance history, clarify permitted scope with the lecturer and complete the university declaration honestly. No claim of independent authorship or completed personal device testing is made by this repository.

## References

- https://react.dev/learn
- https://vite.dev/guide/
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation

Keep the lockfile. Do not use `npm audit fix --force` without reviewing compatibility. Audit results describe known advisories at the time of the check, not a guarantee of safety.
