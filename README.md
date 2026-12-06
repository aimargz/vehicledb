# VehicleDB · CIT 480 Senior Design

VehicleDB browses the live FastAPI catalog or the complete workbook snapshot. The homepage identifies the active source above the catalog counts. The accepted design, **Browse configurations** action and fourth example, `make:ford year:2020+`, are preserved.

## Run against the populated Docker API

1. In the existing **data-quality-console** checkout that owns your populated PostgreSQL volume, start the services. The frontend targets backend commit `a39c5dc`.

   ```sh
   docker compose up -d db api
   docker compose ps
   curl -fsS http://localhost:8000/api/health
   ```

   Wait for both `api` and `database` to read `ok` and `mode` to read `live`. Use the same Compose project and volume as the successful imports. A new, empty volume can pass health while containing zero records.

2. Extract this ZIP. In a second terminal, change into **VehicleDB/site**, the folder containing `index.html` and `package.json`. Node 20+ runs the checks and Python 3 serves the site. There is no package install or frontend build.

   ```sh
   npm test
   npm run check:live
   npm run serve:live
   ```

3. Open **http://localhost:8080/**. Look for **Live API**, then choose **Browse configurations**. Expect 1,983 results. The backend Compose file allows the exact frontend origin `http://localhost:8080`. Use that hostname in the browser and leave port 8080 free for VehicleDB.

The local development server supplies the API origin in its response for `config.js`. The file on disk stays ready for static hosting. For another API, run `npm run serve:live -- --api-origin https://your-api.example` and `npm run check:live -- https://your-api.example`. To configure a static host for live access, set `window.VEHICLEDB_API_ORIGIN` in `config.js` to the HTTP(S) origin only. The API must allow the site's origin through CORS. Use an HTTPS API on an HTTPS site. This plain HTML site reads config.js directly.

If **Workbook snapshot · Complete live catalog unavailable** appears, check health, the selected origin, browser Network requests, CORS and the database volume. Reload after correcting the cause. The read-only `check:live` command compares the live catalog, detail and compare responses to the supplied workbooks' snapshot. It also checks the two successful import totals and data-quality counters. It exits nonzero if the API is unreachable or the data differ.

## Run offline or publish on GitHub Pages

For an offline demo, open the extracted `index.html`. Alternatively run `npm run serve` in its folder and visit **http://localhost:8080/**. The shipped config uses an empty API origin and issues zero API requests.

After the team approves publication:

1. Apply the patch on a review branch as described below, or place the **contents** of `VehicleDB/site/` in an approved publishing branch. Keep `index.html`, both stylesheets, config and scripts, and `images/` at the publishing root. Leave `window.VEHICLEDB_API_ORIGIN = "";` in the published config.
2. In the frontend repository, open **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, the approved branch containing the site, and **/(root)**. Click **Save**. A repository admin may need to do this.
3. After the Pages deployment succeeds, use **Visit site**. The team repository's standard project URL is **https://oortsaa.github.io/CIT-480-Repo/**. Check **Workbook snapshot**, all 1,983 records, both disputed Camry values, the hero and the navigation. In Network, there should be no API requests.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## API contract and data boundaries

| Operation | Use |
| --- | --- |
| GET /api/health | Require API and database availability and live mode. |
| GET /api/makes and /api/models | Resolve the model directory through make IDs and validate each row's make/model pair. |
| GET /api/import-runs | Join a configuration to its import by ID for filename, SHA-256, completion time and result when supplied. |
| GET /api/configurations | Retrieve every page in stable make/ID order with page size 100. The confirmed catalog occupies 19 full pages and one page of 83. |
| GET /api/configurations/{id} | Retrieve details with the selected numeric database ID. |
| POST /api/compare | Send one to three unique numeric IDs in configuration_ids. Validate the response and preserve selection order. |

The client enables live search only after checking the page numbers, page lengths, stable reported total and unique IDs. This release requires at least the confirmed two-workbook count. A short load, unavailable database or failed catalog request selects the entire snapshot. A failed detail or comparison request after a successful load shows a retry message in the dialog and preserves the loaded live catalog and selections.

The existing search engine indexes the active catalog in memory. Field searches, quotes, exclusions, ranges, combined filters, sorting, 24-card pagination and URL restoration work in both modes.

The API returns each configuration's database ID, workbook row, source status and import-run ID. Its import history omits worksheet names. Both supplied workbooks have one worksheet, so the client can show the original workbook name and worksheet when the file hash matches the bundled manifest. Unknown hashes leave the worksheet unavailable. The imported filename is retained even if the file was renamed. Local snapshot IDs such as `workbook-1-row-806` never go to an API endpoint.

| 2010 Toyota Camry SE | Database ID | Original workbook row | Horsepower | Status |
| --- | ---: | ---: | ---: | --- |
| First configuration | 805 | 806 | 169 | DISPUTED |
| Second configuration | 806 | 807 | 179 | DISPUTED |

The two values remain independent and unresolved. The snapshot covers 2000–2026, 10 makes, 30 models and 1,983 configurations, including 1,981 UNVERIFIED and two DISPUTED. All oil and service intervals remain UNVERIFIED. The guides and owner-tip preview remain local.

## Reproduce the workbook snapshot

The accepted cleanup's `data.js` contains the source cell values, row order, IDs, verification statuses and hashes. To reproduce the export with Python and openpyxl:

```sh
python3 scripts/export_workbooks.py "/path/480 project sample pool.xlsx" "/path/New Cars Senior Design.xlsx"
```

| Workbook | Rows | SHA-256 |
| --- | ---: | --- |
| 480 project sample pool.xlsx | 1,322 | 8ae139c5ecfa2c8ad2d64bcf280762c3e24cb30446e9873960fa94dc0dad86eb |
| New Cars Senior Design.xlsx | 661 | 73daf338b147cf9b70fe1937588ab322cd9031f0af759b622d0bfa2f5f8646c0 |

## Apply the review patch

The cumulative patch includes the complete frontend and hero image. Its base is Evan's main commit `3b8b9794f4dbb1e7b3520cd767338fac5f70e621`. From a clean checkout of **oortsaa/CIT-480-Repo**:

```sh
git switch -c frontend/vehicledb-final 3b8b9794f4dbb1e7b3520cd767338fac5f70e621
git apply --check /path/to/VehicleDB_final_frontend.patch
git apply --index /path/to/VehicleDB_final_frontend.patch
git diff --cached --stat
npm test
```

If main advances, reconcile teammate changes on the review branch. See **TEST_RESULTS.md** for the executed checks and **VISUAL_QA.md** for presentation-machine sign-off.
