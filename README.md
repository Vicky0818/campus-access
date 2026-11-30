# Campus Access

A mobile-first **React Progressive Web App (PWA)** for recording access barriers around a campus, such as a blocked ramp or a damaged path. Each record can include a live photo and the device location, is stored on the device with IndexedDB, and keeps working offline.

Records are personal observations, not official maintenance reports. Nothing is sent to campus staff automatically.

- **Live app:** https://campus-access-nfb8.netlify.app/
- **Repository:** https://github.com/Vicky0818/campus-access
- **Module:** COMP10013 Dynamic Web Technologies, University of the West of Scotland

## Main features

| Feature | How it is implemented |
| --- | --- |
| Create, read, update, delete records | React state + IndexedDB (`src/hooks/useRecords.js`, `src/lib/storage.js`) |
| Data persists after closing the app | IndexedDB database `campus-access`, object store `barriers`, key `id` |
| Device API 1: camera | `navigator.mediaDevices.getUserMedia` live preview, frame captured on a canvas and stored as a JPEG Blob (`src/components/PhotoInput.jsx`) |
| Device API 2: geolocation | `navigator.geolocation.getCurrentPosition` with accuracy, timeout and permission handling (`src/components/LocationInput.jsx`) |
| Installable and offline | Web app manifest + a service worker generated at build time (`public/manifest.webmanifest`, `vite.config.js`, `service-worker/sw-template.js`) |
| Search, filter, export | Keyword search, status filter, plain-text report and photo export |
| Mobile-first design | Bottom navigation on phones, side-by-side layout on wide screens, campus-signage visual style, Atkinson Hyperlegible typeface (`src/App.css`, `src/index.css`) |
| DevOps | GitHub Actions CI, Netlify test guardrail, live health check (`.github/workflows/ci.yml`, `netlify.toml`) |

## Technologies

React 19, Vite 8, native IndexedDB, Atkinson Hyperlegible Next (self-hosted via Fontsource), Service Worker + Cache Storage, plain CSS, Node test runner, ESLint, Prettier, GitHub Actions, Netlify.

## Requirements

- [Node.js](https://nodejs.org/) 22 or newer (includes npm)
- Git
- For device features: a browser on **HTTPS** or `localhost` (camera and geolocation are blocked on plain HTTP)

## Install and run locally

```sh
git clone https://github.com/Vicky0818/campus-access.git
cd campus-access
npm ci          # install the exact dependency versions from package-lock.json
npm run dev     # start the development server
```

Open the address shown in the terminal (normally http://localhost:5173). On Windows PowerShell, use `npm.cmd` instead of `npm` if `npm` is blocked.

The development server does **not** register the service worker. To test offline mode locally:

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

Open http://127.0.0.1:4173 and wait for **"App cached for offline use"**.

## Quality checks

```sh
npm test              # unit tests (validation, create vs update, search/filter, export)
npm run lint          # ESLint, including React Hooks rules
npm run format:check  # Prettier formatting
npm run build         # production build + service worker
```

The same checks run automatically on GitHub for every push.

## Install on a phone

1. Open https://campus-access-nfb8.netlify.app/ online and wait for "App cached for offline use".
2. **iPhone (Safari):** tap Share → **Add to Home Screen** → Add.
   **Android (Chrome):** tap **Install app** in the page, or browser menu → Install app.
3. Open Campus Access from the home-screen icon. It opens full screen like a normal app.
4. After the first online visit it also opens with no network (for example in airplane mode).

## How to use

1. **Record a barrier:** enter a title, a location description and a description (all required). Choose a category and status.
   On a phone, tap **New record** in the bottom bar first.
2. **Add a photo (optional):** tap **Open camera**, allow camera access, then **Take photo**. You can also choose an existing photo.
3. **Add your location (optional):** tap **Get my location** and allow location access. The coordinates and their accuracy appear.
4. Tap **Save record**. The record appears in **My records**.
5. **Find records:** use the search box or the status filter.
6. **View details:** shows the photo, coordinates and timestamps, with **Export report** and **Export photo**.
7. **Edit:** tap **Edit**, change fields (e.g. status to "Cleared"), then **Save changes**.
8. **Delete:** tap **Delete**, then **Confirm deletion** (or **Keep record** to cancel).

## Project structure

```text
src/
  main.jsx                 starts React
  App.jsx                  coordinator: shared state and event handlers
  hooks/
    useRecords.js          CRUD: React state + IndexedDB
    useMediaQuery.js       phone vs wide-screen layout
    useOnlineStatus.js     online / offline status
    useServiceWorker.js    offline cache + update notice
    useInstallPrompt.js    "Install app" button where supported
  components/
    BottomNav.jsx          phone navigation: Records / New record
    Icons.jsx              inline SVG pictograms (signage style)
    StatusPlate.jsx        "Still present" / "Cleared" plate
    RecordForm.jsx         create / edit form
    FormFields.jsx         reusable TextField and SelectField
    PhotoInput.jsx         camera API + file fallback
    PhotoPreview.jsx       shows a stored photo Blob
    LocationInput.jsx      geolocation API
    Coordinates.jsx        shows coordinates and accuracy
    RecordList.jsx         search, filter and list
    RecordCard.jsx         one record with Edit / Delete
    RecordDetails.jsx      full details and export
    AppStatus.jsx          network, cache, install and privacy notes
  lib/
    storage.js             all IndexedDB code
    records.js             pure helpers: validation, building records, filtering, report text
    download.js            save a Blob as a file
service-worker/sw-template.js   service worker source (copied to dist/sw.js at build)
vite.config.js             Vite config + plugin that generates the service worker
tests/records.test.js      unit tests
.github/workflows/ci.yml   GitHub Actions pipeline
netlify.toml               Netlify build settings and test guardrail
```

## Design decisions

- **Campus signage style.** Each record shows a green category plate with a white pictogram, like a campus direction sign. Barriers that are still present use a yellow hazard plate; cleared ones use mint. Text uses sentence case, as UK public signs do.
- **Readable for everyone.** Atkinson Hyperlegible Next was designed by the Braille Institute for low-vision readers. Text colours meet high contrast on their backgrounds, every field has a visible label, buttons are at least 46 px tall, and keyboard focus has a strong yellow outline.
- **One task per screen on a phone.** A bottom navigation switches between "Records" and "New record", so the list is not hidden below a long form. On screens 900 px and wider, both are shown side by side (`useMediaQuery`).
- **Respects the device.** Safe-area padding for the iPhone notch and home bar; reduced-motion settings are respected.

## Deployment and DevOps

Netlify is connected to the `master` branch. Every push triggers:

1. **GitHub Actions – check:** `npm ci`, format check, lint, unit tests and production build.
2. **Netlify build:** runs `npm run lint && npm test && npm run build`. If a check fails, Netlify does not publish and the previous working version stays online.
3. **GitHub Actions – live health check:** waits until the live service worker version matches the version built from the commit, then checks that the page, manifest and service worker respond.

## Data, privacy and limitations

- Records live only in this browser on this device. Clearing site data, private browsing or storage pressure can remove them. Export important records.
- No accounts, cloud sync or cross-device backup. Editing in two tabs at the same time is not supported.
- GPS accuracy varies and cannot identify a floor or room, so a written location is always required.
- The first visit must be online so the app files can be cached.

## Development provenance

- The initial skeleton was generated with `create-vite`. The student edited the starter and practised React state.
- The CRUD, IndexedDB, camera, geolocation and PWA implementation (Nov 2026) was AI-assisted with OpenAI Codex, including code explanations and testing support.
- On 29 Nov 2026 the code was restructured for readability with Anthropic Claude (Claude Code): `App.jsx` split into components and custom hooks, comments added, Prettier formatting, more unit tests, and the GitHub Actions / Netlify DevOps setup. Behaviour was kept the same and re-tested. On 30 Nov 2026 the visual design and mobile navigation were redesigned with Claude, following the student's choice of a campus-signage style with bottom navigation.
- The student chose the project direction, configured GitHub/Netlify, performed the iPhone checks and reviewed the code.
- The assessment cover sheet lists Generative AI as Type 1 (Restricted). The student reports that the lecturer allows AI assistance when the code is understood; this is the student's report, not written confirmation. The university declaration must describe the actual assistance honestly.

## References

- React (n.d.) *Learn React*. https://react.dev/learn
- React (n.d.) *Reusing logic with custom hooks*. https://react.dev/learn/reusing-logic-with-custom-hooks
- Vite (n.d.) *Getting started*. https://vite.dev/guide/
- MDN (n.d.) *Using IndexedDB*. https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- MDN (n.d.) *MediaDevices: getUserMedia()*. https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- MDN (n.d.) *Geolocation: getCurrentPosition()*. https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition
- MDN (n.d.) *Offline and background operation*. https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation
- Netlify (n.d.) *File-based configuration*. https://docs.netlify.com/build/configure-builds/file-based-configuration/
