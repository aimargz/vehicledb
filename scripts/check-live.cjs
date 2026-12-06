// Read-only acceptance check for the populated two-workbook Docker database.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {loadLive} = require('../catalog.js');

async function verify(origin, request = fetch) {
  const {rows, meta} = vm.runInNewContext(fs.readFileSync(require.resolve('../data.js'), 'utf8') +
    ';({rows: VEHICLES, meta: SOURCE_META})');
  const sourceRows = new Map(rows.map(v => [meta.sources[v.source].sha256 + '/' + v.source_row, v]));
  const loaded = await loadLive(origin, meta, request);
  async function get(path) {
    const response = await request(new URL('/api/' + path, origin), {signal:AbortSignal.timeout(8000)});
    assert.ok(response.ok, path + ' returned ' + response.status);
    return response.json();
  }
  const [history, quality] = await Promise.all([get('import-runs'), get('data-quality/summary')]);
  const successful = history.filter(run => run.result === 'success');
  assert.equal(successful.length, 2, 'Expected the two confirmed imports');
  for (const source of meta.sources) {
    const run = successful.find(item => item.file_sha256 === source.sha256);
    assert.ok(run, 'Missing successful import of ' + source.filename);
    assert.equal(run.row_count, source.rows);
    assert.equal(run.imported_rows, source.rows);
    assert.equal(run.rejected_rows, 0);
    assert.equal(loaded.rows.filter(v => v.importRunId === run.id).length, source.rows);
  }
  const counters = {total_configurations:1983, brands:10, models:30, unverified:1981, disputed:2,
    verified:0, rejected:0, missing_cells:0, exact_duplicate_rows:0, documented_conflicts:1};
  for (const [key, count] of Object.entries(counters)) assert.equal(quality[key], count, key);
  assert.equal(loaded.rows.length, 1983);
  assert.equal(new Set(loaded.rows.map(v => v.make)).size, 10);
  assert.equal(new Set(loaded.rows.map(v => JSON.stringify([v.make, v.model]))).size, 30);
  const years = loaded.rows.map(v => v.year);
  assert.equal(Math.min(...years), 2000);
  assert.equal(Math.max(...years), 2026);
  for (const v of loaded.rows) {
    const key = v.lineage.sha256 + '/' + v.source_row;
    const expected = sourceRows.get(key);
    assert.ok(expected, 'Missing or repeated workbook row: ' + key);
    for (const field of ['make','model','year','engine','hp','status','oil_interval','service_interval']) {
      assert.equal(v[field], expected[field], key + ' ' + field);
    }
    for (const field of ['trims','drive','trans']) assert.deepEqual(v[field], Array.from(expected[field], String));
    assert.equal(v.lineage.sheet, meta.sources[expected.source].sheet);
    assert.ok(v.importRunId);
    sourceRows.delete(key);
  }
  assert.equal(sourceRows.size, 0);
  const disputed = loaded.rows.filter(v => v.status === 'DISPUTED').map(v => v.id).sort((a,b) => a-b);
  assert.deepEqual(disputed, [805, 806]);
  const pair = await loaded.compare(disputed);
  for (const [index, id] of disputed.entries()) {
    const detail = await loaded.detail(id);
    assert.deepEqual(detail, pair[index]);
    assert.equal(detail.hp, [169, 179][index]);
    assert.equal(detail.source_row, [806, 807][index]);
    assert.equal(detail.status, 'DISPUTED');
  }
  return loaded;
}
if (require.main === module) {
  verify(process.argv[2] || 'http://localhost:8000')
    .then(() => console.log('PASS: all 1,983 live records match the workbook snapshot, including both disputed detail and comparison responses.'))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = {verify};
