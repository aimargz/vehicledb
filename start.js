(async function () {
  const status = document.querySelector('#catalog-mode');
  const controls = document.querySelectorAll('#search-form, .hero-row, #adv, #browse-all, #open-compare');
  const origin = window.VEHICLEDB_API_ORIGIN;
  if (origin) {
    status.textContent = 'Connecting to the live catalog…';
    controls.forEach(control => { control.inert = true; });
  }
  const snapshot = typeof VEHICLES === 'undefined' ? [] : VEHICLES;
  const manifest = typeof SOURCE_META === 'undefined' ? {sources: [], rows: 1983} : SOURCE_META;
  const catalog = await window.VehicleCatalog.selectCatalog(origin, snapshot, manifest,
    (...args) => window.fetch(...args));
  if (!catalog.rows.length) {
    status.textContent = 'Catalog unavailable';
    document.querySelector('#data-error').hidden = false;
    return;
  }
  const label = catalog.mode === 'live' ? 'Live API' :
    catalog.fallback ? 'Workbook snapshot · Complete live catalog unavailable' : 'Workbook snapshot';
  status.textContent = label + ' · Specifications have not been independently verified.';
  window.startDiscovery(catalog);
  window.startSearch(catalog.rows);
  controls.forEach(control => { control.inert = false; });
})();
