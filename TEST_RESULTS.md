# Final integration test results

The accepted cleanup passed all 13 existing Node tests before integration. The integrated site passed all 33 tests with Node 24.22.3. Run `npm test` from the site directory to repeat them.

| Check | Result |
| --- | --- |
| Workbook snapshot | 1,983 records, 10 makes, 30 models, 1,981 UNVERIFIED and two DISPUTED. Re-exporting the two supplied Excel files reproduced data.js byte for byte, including provenance. |
| API transport | A real loopback HTTP server served responses from a contract fixture. It returned 19 pages of 100 and one of 83. Health, directories, import history, numeric detail requests and POST comparison ran through the production client. |
| Data mapping | All fixture records compared to the snapshot by file hash and row. The two Camry detail and compare responses retained 169 and 179 hp, IDs 805 and 806, rows 806 and 807. Unrecognized workbook hashes left the worksheet unavailable. |
| Failure handling | Partial, empty, repeated and inconsistent pages, unsupported statuses, server, JSON and connection errors selected the full snapshot. An empty API origin issued no requests. Dialog request failures and stale responses did not replace live data. |
| UI behavior | Search syntax, URL restoration, sorting, pagination, menus, guide filters, the local tip preview, comparison limits, visible status text and dialog callbacks passed handler-level tests. |
| Layout and accessibility | Source review covered the desktop, tablet and phone breakpoints, focus rules, modal markup, comparison overflow, source wrapping, and loading status announcements. |

The API contract was inspected at backend commit `a39c5dc`. The user's populated Docker service was unreachable at localhost:8000 in this environment. The fixture exercises the client, not PostgreSQL. Run `node scripts/check-live.cjs http://localhost:8000` on the Docker host to verify the actual database. This read-only check fails if it cannot reach the API.

Browser rendering was unavailable. The installed Chromium launcher had no browser executable, and WebKitGTK could not open a display. Both the snapshot HTTP server and the local live-config server returned all 17 referenced page and asset files. JavaScript syntax, Python compilation, local labels and ARIA controls passed. Native focus trapping, visual contrast over the hero, responsive rendering, physical keyboard navigation, assistive-technology announcements and browser console behavior require the local checks in VISUAL_QA.md.
