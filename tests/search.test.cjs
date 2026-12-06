const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const E = require('../engine.js');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../data.js'), 'utf8') + ';globalThis.rows = VEHICLES; globalThis.meta = SOURCE_META;', context);
const rows = context.rows;
E.buildIndex(rows);

test('source snapshot preserves 1,983 distinct configurations and provenance', () => {
  assert.equal(rows.length, 1983);
  assert.equal(new Set(rows.map(v => v.id)).size, 1983);
  assert.equal(new Set(rows.map(v => v.make)).size, 10);
  assert.equal(new Set(rows.map(v => v.make+'|'+v.model)).size, 30);
  assert.deepEqual(Array.from(context.meta.sources, s => s.rows), [1322, 661]);
  for (const v of rows) {
    assert.equal(v.hp, v.raw.horsepower);
    assert.equal(v.engine, v.raw.engine);
    assert.equal(v.trims[0], v.raw.trim);
    assert.equal(v.trans[0], v.raw.transmission);
    assert.equal(v.drive[0], v.raw.drivetrain);
    assert.ok(['UNVERIFIED', 'DISPUTED'].includes(v.status));
    assert.equal(v.oil_interval, v.raw.oil_change_interval_miles);
    assert.equal(v.service_interval, v.raw.service_interval_miles);
    assert.ok(v.source_row >= 2);
  }
});
test('field search combines numeric ranges, exclusions, and exact phrases', () => {
  const q='make:ford year:2010+ hp:>200 -hybrid';
  const results = E.search(rows,q,{},'year-desc');
  assert.ok(results.length > 0);
  for (const v of results) assert.ok(v.make==='Ford' && v.year>=2010 && v.hp>200 && !v.engine.toLowerCase().includes('hybrid'));
  assert.ok(E.search(rows,'"grand caravan"',{},'name').every(v => v.model==='Grand Caravan'));
});
test('filters match independent source rows, including drivetrain and transmission', () => {
  const f={make:'Volkswagen', trans:'5-speed manual', drive:'FWD', yFrom:'2000', yTo:'2010'};
  const actual=E.search(rows,'',f,'year-asc');
  const expected=rows.filter(v=>v.make===f.make && v.trans.includes(f.trans) && v.drive.includes('FWD') && v.year>=2000 && v.year<=2010);
  assert.equal(actual.length, expected.length);
  assert.ok(actual.length>0);
  assert.ok(actual.every((v,i)=>!i||v.year>=actual[i-1].year));
});
test('unknown queries and contradictory year ranges return no matches', () => {
  assert.equal(E.search(rows,'no-such-vehicle',{},'name').length,0);
  assert.equal(E.search(rows,'',{yFrom:2020,yTo:2000},'name').length,0);
});

test('manual, CVT, and automatic aliases preserve search behavior', () => {
  for(const [query,match] of [
    ['trans:manual',v=>v.trans.some(t=>/manual/i.test(t))],
    ['trans:cvt',v=>v.trans.some(t=>/cvt/i.test(t))],
    ['drive:awd',v=>v.drive.includes('AWD')]
  ]) {
    const found=E.search(rows,query,{},'name');
    assert.ok(found.length>0);
    assert.equal(found.length,rows.filter(match).length);
  }
});
test('HTML local links and script/style references point to supplied files', () => {
  const path=require('node:path');
  const root=path.resolve(__dirname,'..');
  for(const file of fs.readdirSync(root).filter(f=>f.endsWith('.html'))) {
    const html=fs.readFileSync(path.join(root,file),'utf8');
    for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if(/^(https?:|data:|#)/.test(url)) continue;
      const target=url.split(/[?#]/)[0];
      assert.ok(fs.existsSync(path.join(root,target)),`${file} references missing ${target}`);
    }
    assert.equal((html.match(/<body>/g)||[]).length,1,`${file} must have one body`);
  }
});


test('one horsepower conflict group retains both disputed Camry source rows', () => {
  const identityFields = ['brand', 'model', 'year', 'trim', 'engine', 'transmission', 'drivetrain'];
  const groups = new Map();
  for (const v of rows) {
    const key = JSON.stringify(identityFields.map(field => v.raw[field]));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(v);
  }
  const conflicts = [...groups.values()].filter(group =>
    new Set(group.map(v => v.raw.horsepower).filter(hp => hp != null && hp !== '')).size > 1);
  assert.equal(rows.length, 1983);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].length, 2);
  const disputed = rows.filter(v => v.status === 'DISPUTED');
  assert.equal(disputed.length, 2);
  assert.deepEqual(Array.from(disputed, v => v.id).sort(), Array.from(conflicts[0], v => v.id).sort());
  assert.deepEqual(Array.from(disputed, v => v.hp).sort((a,b) => a-b), [169, 179]);
  assert.deepEqual(Array.from(disputed, v => v.source_row).sort((a,b) => a-b), [806, 807]);
  for (const v of disputed) {
    assert.equal(v.source, 0);
    assert.equal(v.make, 'Toyota');
    assert.equal(v.model, 'Camry');
    assert.equal(v.year, 2010);
    assert.deepEqual(Array.from(v.trims), ['SE']);
    assert.equal(v.hp, v.raw.horsepower);
  }
  assert.equal(rows.filter(v => v.status === 'UNVERIFIED').length, 1981);
});


test('exported records have no unsupported separate specifications', () => {
  for (const v of rows) for (const key of ['body', 'fuel', 'asp', 'cfg']) assert.equal(Object.hasOwn(v, key), false);
  for (const field of ['body', 'fuel', 'asp', 'cfg']) {
    assert.equal(E.parseQuery(`${field}:unsupported`).terms.length, 0);
    assert.equal(E.search(rows, `${field}:unsupported`, {}, 'name').length, 0);
  }
});
