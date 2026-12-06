window.startDiscovery = function (catalog) {
  const list = catalog.rows;
  const byId = new Map(list.map(v => [String(v.id), v]));
  const selected = new Set();
  const dialog = document.querySelector('#vehicle-dialog');
  const content = document.querySelector('#dialog-content');
  let returnFocus;
  let requestNumber = 0;
  dialog.addEventListener('close', () => {
    requestNumber++;
    document.body.classList.remove('dialog-open');
    const target = returnFocus?.isConnected && returnFocus.getClientRects().length ? returnFocus : document.querySelector('#q');
    target?.focus({preventScroll:true});
  });
  const text = value => value == null || value === '' ? 'Not provided' : String(value);
  const title = v => `${v.year} ${v.make} ${v.model} ${v.trims.join(', ')}`;
  const interval = value => value === 'UNVERIFIED' ? value : text(value) + ' · UNVERIFIED';
  const fields = [
    ['Model year', v => v.year], ['Trim', v => v.trims.join(', ')],
    ['Engine', v => v.engine], ['Horsepower (hp)', v => v.hp],
    ['Transmission', v => v.trans.join(', ')], ['Drivetrain', v => v.drive.join(', ')],
    ['Oil change interval (miles)', v => interval(v.oil_interval)],
    ['Service interval (miles)', v => interval(v.service_interval)],
    ['Verification', v => v.status]
  ];
  const source = v => v.lineage || SOURCE_META.sources[v.source];
  const conflictNotice = 'Conflicting source values exist for this configuration. No value has been selected as authoritative.';
  const provenance = v => {
    const {filename, originalName, sheet} = source(v);
    const names = [originalName, filename].filter((name, index, all) => name && all.indexOf(name) === index);
    return [...names, sheet || 'Worksheet unavailable', 'row ' + v.source_row,
      ...(v.importRunId == null ? [] : ['import run ' + v.importRunId])].join(' · ');
  };

  window.vehicleCard = function (v) {
    return `<article class="vcard" data-status="${esc(v.status)}"><div class="record-top"><span>${esc(v.make)}</span><span>${esc(v.year)}</span></div><div class="vbody"><p class="eyebrow">${esc(v.trims.join(' / ') || 'Trim not provided')}</p><h3>${esc(v.model)}</h3><p class="eng">${esc(v.engine)}</p><div class="spec-strip"><div><b>${esc(text(v.hp))}</b><small>HORSEPOWER</small></div><div><b>${esc(v.drive.join(' / ') || '—')}</b><small>DRIVETRAIN</small></div></div><p class="transmission">${esc(v.trans.join(' / ') || 'Transmission not provided')}</p><span class="status-badge">${esc(v.status)} SOURCE DATA</span><div class="card-actions"><button class="btn light" type="button" data-detail="${esc(v.id)}" aria-haspopup="dialog" aria-label="View specs for ${esc(title(v))}, ${esc(text(v.hp))} hp">View specs ↗</button><button class="compare-button" type="button" data-compare="${esc(v.id)}" aria-pressed="${selected.has(String(v.id))}" aria-label="Compare ${esc(title(v))}, ${esc(text(v.hp))} hp, ${esc(v.trans.join(', '))}, ${esc(v.drive.join(', '))}">${selected.has(String(v.id)) ? '✓ Selected' : '+ Compare'}</button></div></div></article>`;
  };
  function openDialog(label, html) {
    const opening = !dialog.open;
    if (opening) returnFocus = document.activeElement;
    document.querySelector('#dialog-label').textContent = label;
    content.innerHTML = html;
    if (opening) dialog.showModal();
    document.body.classList.add('dialog-open');
    if (opening) document.querySelector('#close-dialog').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  async function showLive(fetchRows, render) {
    const current = ++requestNumber;
    openDialog('LIVE API', '<h2 id="dialog-title" role="status">Loading specifications…</h2>');
    try {
      const result = await fetchRows();
      if (dialog.open && current === requestNumber) render(result);
    } catch {
      if (dialog.open && current === requestNumber) openDialog('LIVE API',
        '<h2 id="dialog-title" role="alert">Specifications unavailable</h2><p>Close and reopen to retry. The catalog still shows the last complete live load.</p>');
    }
  }
  function detail(id) {
    const row = byId.get(id);
    if (!row) return;
    if (catalog.mode === 'live') return showLive(() => catalog.detail(row.id), renderDetail);
    renderDetail(row);
  }
  function renderDetail(v) {
    const run = v.lineage;
    const importInfo = run ? [run.result, run.completedAt].filter(Boolean).join(' · ') : '';
    openDialog('CONFIGURATION / SOURCE RECORD', `<h2 id="dialog-title">${esc(title(v))}</h2><p class="muted">One configuration, as supplied in the project workbook.</p><div class="detail-banner" data-status="${esc(v.status)}"><span class="status-badge">${esc(v.status)}</span>${v.status === 'DISPUTED' ? `<p>${conflictNotice}</p>` : ''}<p>These specifications have not been independently verified. Maintenance intervals are unverified; use manufacturer documentation for service decisions.</p></div><dl class="detail-specs">${fields.map(([label, get]) => `<div><dt>${esc(label)}</dt><dd>${esc(text(get(v)))}</dd></div>`).join('')}</dl><section class="provenance"><h3>Trace this record</h3><p>${esc(provenance(v))}</p><p>Workbook SHA-256</p><code>${esc(text(source(v).sha256))}</code>${catalog.mode === 'live' ? `<p>Database ID ${esc(v.id)} · Source status: ${esc(v.sourceStatus.replaceAll('_', ' '))}</p>${importInfo ? `<p>Import: ${esc(importInfo)}</p>` : ''}` : ''}</section>`);
  }
  function compare() {
    const rows = [...selected].map(id => byId.get(id));
    if (!rows.length) {
      openDialog('COMPARE CONFIGURATIONS', '<h2 id="dialog-title">Start with a vehicle.</h2><p>Select “+ Compare” on up to three configurations, then return here to compare their specifications.</p><a class="btn" href="index.html#brands" id="compare-browse">Browse vehicles →</a>');
      return;
    }
    if (catalog.mode === 'live') return showLive(() => catalog.compare(rows.map(v => v.id)), renderComparison);
    renderComparison(rows);
  }
  function renderComparison(rows) {
    openDialog('SIDE BY SIDE / UP TO 3 CONFIGURATIONS', `<h2 id="dialog-title">Compare the details.</h2><p class="muted">Workbook specifications · Verification status is shown for each configuration.</p>${rows.some(v => v.status === 'DISPUTED') ? `<div class="detail-banner" data-status="DISPUTED"><span class="status-badge">DISPUTED SOURCE DATA</span><p>${conflictNotice}</p></div>` : ''}<div class="table-scroll" tabindex="0" role="region" aria-label="Vehicle comparison table"><table><caption class="sr-only">Selected vehicle specifications and workbook sources</caption><thead><tr><th scope="col">Specification</th>${rows.map(v => `<th scope="col">${esc(title(v))}<small>${esc(text(v.hp))} hp · ${esc(v.drive.join(' / '))}</small></th>`).join('')}</tr></thead><tbody>${fields.map(([label, get]) => `<tr><th scope="row">${esc(label)}</th>${rows.map(v => `<td>${esc(text(get(v)))}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Source</th>${rows.map(v => `<td>${esc(provenance(v))}</td>`).join('')}</tr></tbody></table></div>`);
  }
  function syncSelection(message) {
    document.querySelector('#compare-count').textContent = selected.size;
    document.body.classList.toggle('compare-active', selected.size > 0);
    document.querySelector('#selected-configurations').innerHTML = [...selected].map(id => {
      const v = byId.get(id);
      return `<button type="button" class="selection-chip" data-remove="${esc(id)}" aria-label="Remove ${esc(title(v))}, ${esc(text(v.hp))} hp from comparison">${esc(v.make)} ${esc(v.model)} · ${esc(v.year)} · ${esc(text(v.hp))} hp ×</button>`;
    }).join('');
    document.querySelector('#compare-tray').hidden = selected.size === 0;
    document.querySelector('#selection-status').textContent = message || `${selected.size} of 3 configurations selected`;
    document.querySelectorAll('[data-compare]').forEach(button => {
      const active = selected.has(button.dataset.compare);
      button.setAttribute('aria-pressed', active);
      button.textContent = active ? '✓ Selected' : '+ Compare';
    });
  }
  document.addEventListener('click', event => {
    const detailButton = event.target.closest('[data-detail]');
    if (detailButton) detail(detailButton.dataset.detail);
    const compareButton = event.target.closest('[data-compare]');
    const removeButton = event.target.closest('[data-remove]');
    if (removeButton) { selected.delete(removeButton.dataset.remove); syncSelection(); document.querySelector(selected.size ? '#show-compare' : '#q').focus({preventScroll:true}); }
    if (compareButton) {
      const id = compareButton.dataset.compare;
      if (selected.has(id)) selected.delete(id);
      else if (selected.size < 3) selected.add(id);
      else { syncSelection('Three selected. Remove a selection before adding another.'); return; }
      syncSelection();
    }
    if (event.target.closest('#compare-browse')) dialog.close();
  });
  // Result cards are replaced by the preserved search UI. Restore selection labels.
  new MutationObserver(() => syncSelection()).observe(document.querySelector('#vgrid'), { childList: true });
  document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
  document.querySelector('#open-compare').addEventListener('click', event => { event.preventDefault(); compare(); });
  document.querySelector('#show-compare').addEventListener('click', compare);
  document.querySelector('#clear-compare').addEventListener('click', () => { selected.clear(); syncSelection(); document.querySelector('#q').focus(); });
  if (list.length) {
    const years = list.map(v => v.year);
    document.querySelector('#dataset-stats').innerHTML = [[new Set(list.map(v => v.make)).size,'BRANDS'],[new Set(list.map(v => JSON.stringify([v.make, v.model]))).size,'MODELS'],[list.length.toLocaleString(),'CONFIGURATIONS'],[`${Math.min(...years)}–${Math.max(...years)}`,'MODEL YEARS']].map(([n,label]) => `<div><strong>${n}</strong><span>${label}</span></div>`).join('');
    const examples = ['Toyota', 'Honda', 'BMW'].map(make => list.filter(v => v.make === make).sort((a,b) => b.year-a.year)[0]).filter(Boolean);
    document.querySelector('#featured-grid').innerHTML = examples.map(window.vehicleCard).join('');
  }
};
