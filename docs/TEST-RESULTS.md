# Verification record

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
