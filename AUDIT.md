# Historical audit of the accepted frontend before integration

For the shipped integration, see README.md and TEST_RESULTS.md.

Upstream inspected: `oortsaa/CIT-480-Repo`, main
`3b8b9794f4dbb1e7b3520cd767338fac5f70e621`.
Connected GitHub permissions: pull allowed; push unavailable.

## Upstream findings

| Area | Finding | This patch |
| --- | --- | --- |
| Data/search | data.js has zero bytes; app exits before wiring controls | Restored exact workbook rows |
| Search engine | Query parser, index, ranges, filters, sort and guide search exist | Preserved parser/ranges/sorts; removed unsupported fields and inferred transmission categories |
| Vehicle cards | Engine groups assumed, no detail or compare workflow | Independent configuration cards, source detail, three-way comparison |
| Images | No image files in repository; every expected image missing | Added self-contained decorative hero; removed broken record/logo image requests |
| Presentation | Orange/light WrenchWise layout differs from VehicleDB concepts | Navy/blue presentation layer, cinematic hero, brand discovery, mobile rules |
| Guides | Guide/parts/resource rendering and deep links exist | Preserved, unverified labels and keyboard tab navigation added |
| Owner tip | Missing share.js, bad stylesheet path, incorrect guide script name, duplicate body, missing references page | Repaired existing local-only preview |
| Verification | Generic maintenance advice could look applicable to a chosen vehicle | Source status and intervals explicit, no vehicle service recommendation |
| API | No existing API adapter | Deferred until Copilot backend PR is reviewed |
| Tests/build | No package file, test suite, or build tool | Added dependency-free Node checks; remains static |

## Checks completed

- Both actual workbook files read directly: 1,322 + 661 = 1,983 nonempty rows.
- 1,983 distinct complete source rows; 10 brands and 30 brand/model pairs.
- One horsepower conflict group: original source rows 806/807 (169/179 hp).
  Both remain present as DISPUTED; the other 1,981 records are UNVERIFIED.
- Source export has record-level workbook/worksheet/row and file-hash lineage.
- Node checks cover data totals/provenance, field/range/exclusion search,
  combined filters, sorting, unknown queries, transmission queries, conflict
  group membership and counts, detail/comparison status output, local
  HTML script/style/link paths, and duplicate body tags.
- JavaScript syntax checked with Node for all shipped scripts.
- Independent comparison of exported raw values to both source workbooks.
- Patch tested for application against an exact copy of upstream's file tree.

## Browser validation outstanding

Chromium/Playwright launch was attempted. The environment denied its required
socket with `Operation not permitted`, so no browser screenshots or visual
pass are claimed. Desktop/mobile behavior and layout still need a browser pass.

Checklist: 1440px desktop, 768px tablet, 390px and 320px phone; menu toggle;
all-brand/model browsing; blank search; search/filter URL reload; reset;
24-row pagination; empty results; select/remove/clear comparisons; reject a
fourth selection; compare table horizontal scroll; detail source rows;
Escape and focus return from dialogs; guide deep links and keyboard tabs;
owner-tip preview; no horizontal page overflow; no console exceptions.

## Presentation scope

Delivered now: discovery, technical source records, comparisons, guide access,
responsive styles. Later: reviewed API integration and approved model imagery.
3D exploration needs actual model assets and remains outside this patch.


## Focused pre-integration QA

All 13 Node tests pass, along with JavaScript syntax, Python exporter compile,
local HTML/CSS reference checks, data-preservation comparison, and patch checks.

All nine VehicleDB concept images were reviewed again. The implementation
uses their navy surfaces, blue edges/actions, cinematic hero, compact source
cards, and side-by-side specification hierarchy. Per-model photos, manufacturer
logos, verified badges, and 3D controls are not claimed by this implementation.
No suitable factual assets were available for those mockup elements.

The runtime remains fully static: no FastAPI integration, backend changes,
network data calls, or changes to Evan's main branch.

Control audit: all three HTML pages, local links/fragments, scripts/styles,
CSS image URLs, form labels and aria-controls resolve. Search handler checks
cover all/browse, 24/48 pagination, text query, linked filters, make/model reset,
sort/reset, active-filter removal, URL restoration, invalid sort, empty results,
and advanced-panel toggle. Comparison checks cover status output, source rows,
three-record limit, fourth-record rejection, selection removal/clear, empty
comparison and explicit close. Page checks cover menu Escape/navigation/outside
dismissal, guide deep links/tabs/filter/invalid hash, and local text-only tip
preview. These are handler-level checks, not browser or screen-reader tests.

White text on the new primary button color (#0668cf) measures 5.40:1 contrast.
Hero-image text contrast, modal focus trapping, native validation, responsive
layout, zoom/reflow, and reduced-motion behavior still require a real browser.
Desktop (1440+), tablet (768–1050), phone (390), and narrow phone (320) CSS were
reviewed logically, including card grids, form widths, nav/tray wrapping,
comparison overflow and sticky dialog close controls. Use VISUAL_QA.md.

Data comparison with the corrected baseline confirms the only removed fields
are the unsupported separate cfg/asp/fuel/body attributes. All 1,983 source
records, raw cell values, statuses, IDs/order and provenance are unchanged.
