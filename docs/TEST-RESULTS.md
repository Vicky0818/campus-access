# Verification record

Sections are dated and kept in order. Earlier results are not edited.

Date: 2026-11-22. Tester: OpenAI Codex using the local browser UI and command-line checks. These are not the student's iPhone results.

## Passed

| Check | Observed result |
| --- | --- |
| Production build | Vite completed and generated dist/sw.js and manifest assets. |
| ESLint | Completed without reported errors. |
| Node tests | 5 passed: validation, trimming without losing Blob/GPS, invalid fields, combined filters, accurate export. |
| npm audit | 0 known vulnerabilities at check time; not a security guarantee. |
| Create/read persistence | Saved QA Library ramp, refreshed and found it again. |
| Update persistence | Changed status to Cleared, saved and refreshed; value remained. |
| Photo storage | Imported generated icon PNG through the file chooser, saved, refreshed and saw the stored photo in details. This does not test live camera capture. |
| Search and filter | With two records, keyword library plus Cleared displayed only the matching record. |
| Export | Downloaded report contained actual title/status, no GPS claim when absent, and the no-submission disclaimer. |
| Delete/cancel | Keep record retained it; Confirm deletion removed it; refreshed and confirmed removal. |
| Cached app | After online cache readiness, stopped the preview server and refreshed successfully. |
| Offline writes | With the origin server stopped, created QA offline path, refreshed and read it again. |
| Cleanup | Removed only assistant-created QA records; test origin showed 0 records. |

Browser origin: http://127.0.0.1:4173/. It has separate storage from http://localhost:5173/ and the future HTTPS deployment. The server-stop test verifies cached operation when the origin cannot serve files; it is not a phone airplane-mode or Safari lifecycle test.

## Still pending — record real results, do not pre-check

- [ ] iPhone model / iOS version / final HTTPS URL / date recorded.
- [ ] Safari → Add to Home Screen → launch installed web app.
- [ ] Camera permission allowed → live preview → take photo → save → close/reopen → photo retained.
- [ ] Camera permission denied → helpful message and file/manual fallback usable.
- [ ] Location allowed → coordinates, accuracy and capture time displayed and persisted.
- [ ] Location denied/unavailable → helpful message, manual location still allows saving.
- [ ] First online cache complete → airplane mode (Wi-Fi also off) → close/reopen app → read, create, edit, delete → reopen again.
- [ ] Phone layout, keyboard, focus, scrolling and controls usable.
- [ ] Text/photo export works in the iPhone download/share UI.
- [ ] Deployed update offered without losing a saved record; user-controlled reload works.
- [ ] Storage-full/failure behavior tested in a suitable disposable environment if feasible.
- [ ] Lecturer can access the repository and deployment by the intended sharing method.

Do not delete useful personal data to test storage failure. Do not upload private photos or precise locations as public test evidence.

---

## Update 2026-11-25 — student-reported iPhone results

The student confirmed in chat ("B01857758，全部") that these five checks passed on her iPhone:

- Add to Home Screen and launch from the icon
- Live camera capture
- Location capture
- Reopen with no network
- Records retained after closing and reopening

These are student-reported results. Device model, iOS version and screen recordings are still to be captured. They do not cover permission denial, full offline CRUD on the phone, export on the phone, updates or storage-full behaviour.

## Update 2026-11-29 — after the readability refactor (Claude, automated)

Tester: Anthropic Claude in a Linux workspace with headless Google Chrome (mobile viewport 390×844) against `npm run preview` at http://127.0.0.1:4173/. Not an iPhone test.

| Check | Result |
| --- | --- |
| `npm ci` from a clean copy, format check, ESLint, production build | Passed |
| Unit tests | 7 passed (2 new: create vs update keeps id/createdAt; newest-first sort) |
| Whitespace-only title rejected, other input kept | Passed |
| Create two records (one with an imported 2000×1500 PNG) | Passed, count 2 |
| Reload: records and stored photo Blob still shown | Passed |
| Edit: focus moves to Title; status changed to Cleared; count stays 2 | Passed |
| Cancel editing leaves the record unchanged | Passed |
| Search + status filter | Passed |
| Export report contains title and "not submitted" note | Passed |
| Delete: "Keep record" retains it; confirm removes it; reload confirms | Passed |
| Browser set offline: reload opens app with data; create record offline; reload keeps it | Passed |
| Camera (Chrome fake camera device): live preview, Save paused while open, Take photo stores a JPEG Blob, Cancel releases camera | Passed |
| Geolocation (simulated 55.8434, -4.4296, ±12 m): coordinates and accuracy shown; saved with record and still shown after reload | Passed |
| Geolocation permission not granted: "Location permission denied" message, form still usable | Passed |
| Browser console / page errors during the run | None |

These checks repeat the behaviour of the earlier version after the code was restructured. The iPhone should be re-checked after deployment (install, live camera, location, airplane-mode reopen).
