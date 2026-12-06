// Exercise actual view handlers without requiring a browser or changing app code.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function viewHarness() {
  const elements = new Map();
  const events = {};
  const getElement = selector => {
    if (!elements.has(selector)) elements.set(selector, {
      innerHTML: '', textContent: '', open: false, handlers: {},
      focus() {},
      addEventListener(type, handler) { this.handlers[type] = handler; },
      showModal() { this.open = true; }, close() { this.open = false; }
    });
    return elements.get(selector);
  };
  const context = vm.createContext({
    window: {},
    document: {
      body: {classList: {add() {}, remove() {}, toggle() {}}},
      querySelector: getElement,
      querySelectorAll: () => [],
      addEventListener: (type, handler) => { events[type] = handler; }
    },
    MutationObserver: class { observe() {} },
    esc: value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
  });
  vm.runInContext(fs.readFileSync(require.resolve('../data.js'), 'utf8') + ';globalThis.rows=VEHICLES;', context);
  vm.runInContext(fs.readFileSync(require.resolve('../discovery.js'), 'utf8'), context);
  const clickRecord = (selector, dataset) => events.click({target:{closest: key => key === selector ? {dataset} : null}});
  return {context, getElement, clickRecord};
}

test('cards, details, and comparison display disputed status and retain both horsepower values', () => {
  const {context, getElement, clickRecord} = viewHarness();
  context.window.startDiscovery({mode:'snapshot', rows:context.rows});
  const disputed = context.rows.filter(v => v.status === 'DISPUTED');
  for (const v of disputed) {
    assert.match(context.window.vehicleCard(v), /DISPUTED SOURCE DATA/);
    clickRecord('[data-detail]', {detail:v.id});
    const detail = getElement('#dialog-content').innerHTML;
    assert.match(detail, /class="status-badge">DISPUTED<\/span>/);
    assert.match(detail, /No value has been selected as authoritative/);
    assert.ok(detail.includes(`<dd>${v.hp}</dd>`));
    assert.ok(detail.includes(`row ${v.source_row}`));
    clickRecord('[data-compare]', {compare:v.id});
  }
  getElement('#show-compare').handlers.click();
  const comparison = getElement('#dialog-content').innerHTML;
  const verificationRow = comparison.match(/<th scope="row">Verification<\/th>(.*?)<\/tr>/)[1];
  assert.equal((verificationRow.match(/DISPUTED/g) || []).length, 2);
  assert.doesNotMatch(verificationRow, /UNVERIFIED/);
  assert.match(comparison, /<td>169<\/td><td>179<\/td>/);
  assert.match(comparison, /No value has been selected as authoritative/);
  const ordinary = context.rows.find(v => v.status === 'UNVERIFIED');
  assert.match(context.window.vehicleCard(ordinary), /UNVERIFIED SOURCE DATA/);
  clickRecord('[data-detail]', {detail:ordinary.id});
  assert.match(getElement('#dialog-content').innerHTML, /class="status-badge">UNVERIFIED<\/span>/);
  assert.doesNotMatch(getElement('#dialog-content').innerHTML, /No value has been selected as authoritative/);
  clickRecord('[data-compare]', {compare:ordinary.id});
  assert.equal(getElement('#compare-count').textContent, 3);
  const fourth = context.rows.find(v => v.id !== ordinary.id && v.status !== 'DISPUTED');
  clickRecord('[data-compare]', {compare:fourth.id});
  assert.equal(getElement('#compare-count').textContent, 3);
  assert.match(getElement('#selection-status').textContent, /Three selected/);
  clickRecord('[data-remove]', {remove:disputed[0].id});
  assert.equal(getElement('#compare-count').textContent, 2);
  assert.match(getElement('#selected-configurations').innerHTML, /179 hp/);
  getElement('#clear-compare').handlers.click();
  assert.equal(getElement('#compare-count').textContent, 0);
  assert.equal(getElement('#compare-tray').hidden, true);
  getElement('#open-compare').handlers.click({preventDefault() {}});
  assert.match(getElement('#dialog-content').innerHTML, /Start with a vehicle/);
  getElement('#close-dialog').handlers.click();
  assert.equal(getElement('#vehicle-dialog').open, false);
});

test('live dialogs use numeric IDs, respect close, and show request failures without substituting snapshot details', async () => {
  const {context, getElement, clickRecord} = viewHarness();
  const rows = Array.from(context.rows.filter(v => v.status === 'DISPUTED'), (v, index) => ({
    ...v, id:805+index, importRunId:44, sourceStatus:'no_source_recorded',
    lineage:{filename:'imported.xlsx',sheet:'Workbook sheet',sha256:'a'.repeat(64)}
  }));
  let finishDetail;
  const calls = [];
  const catalog = {
    mode:'live', rows,
    detail(id) {
      calls.push(id);
      return new Promise(resolve => { finishDetail = resolve; });
    },
    async compare(ids) {
      calls.push(Array.from(ids));
      return Array.from(ids, id => rows.find(v => v.id === id));
    }
  };
  context.window.startDiscovery(catalog);
  const dialog = getElement('#vehicle-dialog');
  const html = () => getElement('#dialog-content').innerHTML;
  const tick = () => new Promise(resolve => setImmediate(resolve));
  clickRecord('[data-detail]', {detail:'805'});
  assert.match(html(), /Loading specifications/);
  dialog.close();
  dialog.handlers.close();
  clickRecord('[data-compare]', {compare:'806'});
  clickRecord('[data-compare]', {compare:'805'});
  getElement('#show-compare').handlers.click();
  await tick();
  assert.match(html(), /<td>179<\/td><td>169<\/td>/);
  assert.match(html(), /imported.xlsx · Workbook sheet · row 807 · import run 44/);
  finishDetail(rows[0]);
  await tick();
  assert.match(html(), /Compare the details/);
  clickRecord('[data-detail]', {detail:'805'});
  finishDetail(rows[0]);
  await tick();
  assert.match(html(), /Database ID 805/);
  assert.match(html(), /DISPUTED/);
  assert.match(html(), /row 806/);
  assert.match(html(), /UNVERIFIED/);
  assert.match(html(), /a{64}/);
  assert.deepEqual(calls, [805,[806,805],805]);
  catalog.compare = async () => { throw new Error('unavailable'); };
  getElement('#show-compare').handlers.click();
  await tick();
  assert.match(html(), /Specifications unavailable/);
  assert.doesNotMatch(html(), /imported.xlsx|<table>/);
  assert.equal(getElement('#compare-count').textContent, 2);
});
