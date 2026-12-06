const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const vm = require('node:vm');
const {selectCatalog, loadLive} = require('../catalog.js');
const {verify} = require('../scripts/check-live.cjs');
const engine = require('../engine.js');

const {snapshot, meta} = vm.runInNewContext(fs.readFileSync(require.resolve('../data.js'), 'utf8') +
  ';({snapshot: VEHICLES, meta: SOURCE_META})');
const makes = [...new Set(snapshot.map(v => v.make))].map((name, i) => ({id: i+1, name}));
const models = [];
for (const make of makes) {
  for (const name of new Set(snapshot.filter(v => v.make === make.name).map(v => v.model))) {
    models.push({id: models.length + 1, name, make_id: make.id});
  }
}
// Model the published HTTP schema, using fixture IDs unrelated to workbook-row strings.
const runs = Array.from(meta.sources, (s, i) => ({id: 31+i, filename: 'import-' + i + '.xlsx', file_sha256: s.sha256,
  result:'success', row_count:s.rows, imported_rows:s.rows, rejected_rows:0}));
const rows = Array.from(snapshot, (v, i) => ({
  id: v.status === 'DISPUTED' ? (v.hp === 169 ? 805 : 806) : 10000+i,
  source_row: v.source_row, make: v.make, model: v.model, year: v.year, horsepower: v.hp,
  trim: String(v.trims[0]), transmission: v.trans[0], engine: v.engine, drivetrain: v.drive[0],
  verification_status: v.status.toLowerCase(), source_status: 'no_source_recorded', last_reviewed_at: null,
  import_run_id: runs[v.source].id, oil_change_interval_miles: v.oil_interval,
  service_interval_miles: v.service_interval
})).sort((a,b) => a.make.localeCompare(b.make) || a.id - b.id);
const origin = 'http://vehicledb.example';
function payload(url, options) {
  const path = url.pathname;
  if (path === '/api/health') return {api:'ok', database:'ok', mode:'live'};
  if (path === '/api/makes') return makes;
  if (path === '/api/models') return models;
  if (path === '/api/import-runs') return runs;
  if (path === '/api/data-quality/summary') return {total_configurations:1983,brands:10,models:30,unverified:1981,
    disputed:2,verified:0,rejected:0,missing_cells:0,exact_duplicate_rows:0,documented_conflicts:1};
  if (path === '/api/configurations') {
    const page = Number(url.searchParams.get('page'));
    assert.equal(url.searchParams.get('page_size'), '100');
    assert.equal(url.searchParams.get('sort'), 'make');
    assert.equal(url.searchParams.get('order'), 'asc');
    return {items:rows.slice((page-1)*100,page*100), total:rows.length, page, page_size:100};
  }
  if (path === '/api/compare') {
    assert.equal(options.method, 'POST');
    const ids = JSON.parse(options.body).configuration_ids;
    assert.ok(ids.every(Number.isSafeInteger));
    return {fields:['horsepower','verification_status'], configurations:ids.map(id => rows.find(r => r.id === id))};
  }
  assert.match(path, /^\/api\/configurations\/\d+$/);
  return rows.find(r => r.id === Number(path.split('/').pop()));
}
function transport(transform = data => data) {
  return async (path, options) => {
    const url = new URL(path);
    const data = transform(structuredClone(payload(url, options)), url, options);
    if (data instanceof Response) return data;
    return Response.json(data);
  };
}

test('real HTTP transport loads all 20 fixture pages and uses numeric detail and compare IDs', async t => {
  const pages = [], requests = [];
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, origin);
      let body = '';
      for await (const chunk of req) body += chunk;
      const data = payload(url, {method:req.method, body});
      if (url.pathname === '/api/configurations') pages.push(data.items.length);
      requests.push(req.method + ' ' + url.pathname);
      res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify(data));
    } catch (error) { res.writeHead(500).end(error.message); }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const live = await verify('http://127.0.0.1:' + server.address().port);
  assert.deepEqual(pages, [...Array(19).fill(100),83]);
  for (const route of ['GET /api/health','GET /api/makes','GET /api/models','GET /api/import-runs',
    'POST /api/compare','GET /api/configurations/805','GET /api/configurations/806']) assert.ok(requests.includes(route));
  engine.buildIndex(live.rows);
  engine.buildIndex(snapshot);
  const query = 'make:ford year:2010+ -hybrid hp:150-400';
  const filters = {drive:'4WD'};
  const expected = engine.search(snapshot, query, filters, 'hp-desc').map(v => v.hp);
  assert.ok(expected.length);
  assert.deepEqual(engine.search(live.rows, query, filters, 'hp-desc').map(v => v.hp), Array.from(expected));
  assert.equal(engine.search(live.rows, 'no-such-config', {}, 'name').length, 0);
});

test('no API configured uses the complete snapshot without network traffic', async () => {
  let calls = 0;
  const catalog = await selectCatalog('', snapshot, meta, () => calls++);
  assert.equal(calls, 0);
  assert.equal(catalog.rows, snapshot);
  assert.equal(catalog.mode, 'snapshot');
  assert.ok(!catalog.fallback);
});

const pageTwo = (data, url) => url.searchParams.get('page') === '2';
for (const [name, transform] of Object.entries({
  'database down': (d,u) => u.pathname.endsWith('/health') ? {...d, database:'down'} : d,
  'failed import history': (d,u) => u.pathname.endsWith('import-runs') ? new Response(null,{status:503}) : d,
  'empty database': (d,u) => u.pathname.endsWith('/configurations') ? {...d, total:0, items:[]} : d,
  'single workbook': (d,u) => u.pathname.endsWith('/configurations') ? {...d,total:1322} : d,
  'short middle page': (d,u) => pageTwo(d,u) ? {...d,items:d.items.slice(1)} : d,
  'changed total': (d,u) => pageTwo(d,u) ? {...d,total:2000} : d,
  'wrong page': (d,u) => pageTwo(d,u) ? {...d,page:1} : d,
  'repeated ID across pages': (d,u) => {if (pageTwo(d,u)) d.items[0]=rows[0];return d;},
  'unknown make/model': (d,u) => u.pathname.endsWith('/models') ? [] : d,
  'unsupported status': (d,u) => {if (pageTwo(d,u)) d.items[0].verification_status='trusted';return d;},
  'page HTTP failure': (d,u) => pageTwo(d,u) ? new Response(null,{status:500}) : d,
  'invalid JSON': (d,u) => pageTwo(d,u) ? new Response('{') : d,
  'connection or CORS error': () => {throw new TypeError('Failed to fetch');}
})) {
  test(name + ' selects only the untouched workbook snapshot', async () => {
    const c = await selectCatalog(origin, snapshot, meta, transport(transform));
    assert.equal(c.mode, 'snapshot');
    assert.equal(c.fallback, true);
    assert.equal(c.rows, snapshot);
    assert.equal(c.detail, undefined);
    assert.equal(c.rows.length, 1983);
    assert.ok(c.rows.every(v => typeof v.id === 'string'));
  });
}
test('invalid origin falls back without sending requests', async () => {
  let calls = 0;
  const c = await selectCatalog('file:///tmp/test', snapshot, meta, () => calls++);
  assert.equal(calls, 0);
  assert.ok(c.fallback);
});

test('live provenance is joined by import ID and hash; unknown worksheets stay absent', async () => {
  const c = await loadLive(origin, meta, transport((d,u) => {
    if (u.pathname.endsWith('import-runs')) { d.reverse(); d[0].file_sha256='c'.repeat(64); }
    return d;
  }));
  const v = await c.detail(806);
  assert.equal(v.hp,179);
  assert.equal(v.lineage.filename,runs[0].filename);
  assert.equal(v.lineage.originalName,meta.sources[0].filename);
  assert.equal(v.lineage.sheet,meta.sources[0].sheet);
  assert.equal(v.sourceStatus,'no_source_recorded');
  const other = c.rows.find(r => r.importRunId === runs[1].id);
  assert.equal(other.lineage.sheet,undefined);
  assert.equal(other.lineage.originalName,undefined);
  assert.equal(other.lineage.sha256,'c'.repeat(64));
});

test('detail and compare errors stay in live mode and never substitute workbook data', async () => {
  let calls = 0;
  const c = await loadLive(origin, meta, transport((d,u) => {
    calls++;
    if (u.pathname.endsWith('/805')) return {...d,id:806};
    if (u.pathname.endsWith('/806')) return new Response(null,{status:404});
    if (u.pathname.endsWith('/compare')) return {...d,configurations:[d.configurations[0],d.configurations[0]]};
    return d;
  }));
  const before = calls;
  for (const invalid of [[],[805,805],[805,806,805,806],['workbook-1-row-806'],['805']]) {
    await assert.rejects(c.compare(invalid), /Invalid selection/);
  }
  assert.equal(calls,before);
  await assert.rejects(c.detail(805), /Unexpected detail ID/);
  await assert.rejects(c.detail(806), /404/);
  await assert.rejects(c.compare([805,806]), /repeated database ID/i);
  assert.equal(c.mode,'live');
});

test('startup announces the active mode and starts both views with the same complete catalog', async () => {
  for (const mode of ['live','fallback','snapshot']) {
    const status = {textContent:''};
    const control = {inert:false};
    const view = {};
    const context = {
      VEHICLES:snapshot, SOURCE_META:meta,
      document:{querySelector:() => status, querySelectorAll:() => [control]},
      window:{VEHICLEDB_API_ORIGIN:mode === 'snapshot' ? '' : origin,
        VehicleCatalog:{selectCatalog}, fetch:mode === 'fallback' ? transport(() => {throw Error();}) : transport(),
        startSearch:rows => { view.rows = rows; },
        startDiscovery:catalog => { view.catalog = catalog; }}
    };
    const startup = vm.runInNewContext(fs.readFileSync(require.resolve('../start.js'),'utf8'), context);
    assert.equal(view.catalog, undefined);
    if (mode !== 'snapshot') {
      assert.equal(control.inert,true);
      assert.match(status.textContent,/Connecting/);
    }
    await startup;
    assert.equal(control.inert,false);
    assert.equal(view.rows,view.catalog.rows);
    assert.equal(view.rows.length,1983);
    assert.match(status.textContent, mode === 'live' ? /^Live API/ : /^Workbook snapshot/);
    assert.equal(status.textContent.includes('unavailable'),mode === 'fallback');
    assert.equal(view.rows === snapshot, mode !== 'live');
  }
});
