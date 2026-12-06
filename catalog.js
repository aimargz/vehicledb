// The search UI receives one complete catalog. Only live records carry database IDs.
(function (root) {
  const positiveId = value => Number.isSafeInteger(value) && value > 0;
  const statuses = new Set(['unverified', 'disputed', 'verified', 'rejected']);
  function requireValue(condition, message) {
    if (!condition) throw new Error(message);
  }

  function makeRequests(origin, fetchImpl) {
    const url = new URL(origin);
    requireValue(['http:', 'https:'].includes(url.protocol) && url.pathname === '/' &&
      !url.search && !url.hash && !url.username && !url.password, 'Invalid API origin');
    return async function request(path, options = {}) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetchImpl(url.origin + '/api' + path, {
          ...options, signal: controller.signal, credentials: 'omit', cache: 'no-store'
        });
        requireValue(response.ok, 'API request failed: ' + response.status);
        return await response.json();
      } finally {
        clearTimeout(timeout);
      }
    };
  }

  function idMap(records) {
    requireValue(Array.isArray(records), 'Invalid API collection');
    const map = new Map();
    for (const record of records) {
      requireValue(record && positiveId(record.id) && !map.has(record.id), 'Invalid or repeated database ID');
      map.set(record.id, record);
    }
    return map;
  }

  async function loadLive(origin, meta, fetchImpl) {
    const request = makeRequests(origin, fetchImpl);
    const health = await request('/health');
    requireValue(health.api === 'ok' && health.database === 'ok' && health.mode === 'live', 'Database unavailable');
    const [makes, models, runs] = await Promise.all(['/makes', '/models', '/import-runs'].map(path => request(path)));
    const makeIds = idMap(makes);
    const modelIds = idMap(models);
    const runIds = idMap(runs);
    const modelNames = new Map();
    for (const model of modelIds.values()) {
      const make = makeIds.get(model.make_id);
      requireValue(make?.name && model.name, 'Invalid model directory');
      if (!modelNames.has(make.name)) modelNames.set(make.name, new Set());
      modelNames.get(make.name).add(model.name);
    }
    const sheets = new Map(meta.sources.map(source => [source.sha256, source]));
    function configuration(row) {
      requireValue(row && positiveId(row.id) && positiveId(row.source_row) &&
        Number.isInteger(row.year) && positiveId(row.horsepower) && statuses.has(row.verification_status) &&
        modelNames.get(row.make)?.has(row.model) &&
        ['trim','engine','transmission','drivetrain','oil_change_interval_miles','service_interval_miles','source_status']
          .every(key => typeof row[key] === 'string'), 'Invalid configuration');
      const run = runIds.get(row.import_run_id);
      requireValue(row.import_run_id === null || run, 'Unknown import run');
      const original = sheets.get(run?.file_sha256);
      return {
        id: row.id, make: row.make, model: row.model, year: row.year, hp: row.horsepower,
        engine: row.engine, trims: [row.trim], drive: [row.drivetrain], trans: [row.transmission],
        status: row.verification_status.toUpperCase(), oil_interval: row.oil_change_interval_miles,
        service_interval: row.service_interval_miles, source_row: row.source_row,
        importRunId: row.import_run_id, sourceStatus: row.source_status, lastReviewed: row.last_reviewed_at,
        lineage: {filename: run?.filename, sheet: original?.sheet, sha256: run?.file_sha256,
          originalName: original?.filename, completedAt: run?.completed_at, result: run?.result}
      };
    }

    const rows = [];
    const ids = new Set();
    let total;
    for (let page = 1; ; page++) {
      const batch = await request('/configurations?sort=make&order=asc&page_size=100&page=' + page);
      if (page === 1) total = batch.total;
      requireValue(Number.isSafeInteger(total) && total >= meta.rows &&
        batch.total === total && batch.page === page && batch.page_size === 100 &&
        Array.isArray(batch.items) && batch.items.length === Math.min(100, total - rows.length),
        'Incomplete catalog page');
      for (const item of batch.items) {
        const record = configuration(item);
        requireValue(!ids.has(record.id), 'Repeated configuration ID');
        ids.add(record.id);
        rows.push(record);
      }
      if (rows.length === total) break;
    }

    function checkIds(requested) {
      requireValue(requested.length >= 1 && requested.length <= 3 &&
        new Set(requested).size === requested.length && requested.every(id => ids.has(id)), 'Invalid selection');
    }
    return {
      mode: 'live', rows,
      async detail(id) {
        checkIds([id]);
        const record = configuration(await request('/configurations/' + id));
        requireValue(record.id === id, 'Unexpected detail ID');
        return record;
      },
      async compare(requested) {
        checkIds(requested);
        const response = await request('/compare', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({configuration_ids: requested})
        });
        const records = idMap(response.configurations);
        requireValue(records.size === requested.length && requested.every(id => records.has(id)), 'Unexpected comparison IDs');
        return requested.map(id => configuration(records.get(id)));
      }
    };
  }

  async function selectCatalog(origin, snapshot, meta, fetchImpl) {
    if (origin) {
      try {
        return await loadLive(origin, meta, fetchImpl);
      } catch {
        return {mode: 'snapshot', rows: snapshot, fallback: true};
      }
    }
    return {mode: 'snapshot', rows: snapshot};
  }

  const api = {selectCatalog, loadLive};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VehicleCatalog = api;
})(typeof window === 'undefined' ? globalThis : window);
