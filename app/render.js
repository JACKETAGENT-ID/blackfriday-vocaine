// render.js — one job: turn deals into HTML strings.
// It never touches state or events; app.js owns those.

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function signalClass(signal) {
  if (signal === 'NEW LOW') return 'sig-new';
  if (signal === 'STRONG DEAL') return 'sig-strong';
  return 'sig-routine';
}

function cardHtml(deal) {
  const pct = discountPct(deal);
  const saved = dollarsSaved(deal);
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="signal ' + signalClass(deal.signal) + '">' + esc(deal.signal) + '</span>' +
    '<span class="pct">−' + pct + '%</span></div>' +
    '<h3 class="card-name"><a href="#/deal/' + esc(deal.id) + '">' + esc(deal.name) + '</a></h3>' +
    '<p class="chips"><span class="chip store">' + esc(deal.store) + '</span>' +
    '<span class="chip">' + esc(deal.category) + '</span></p>' +
    '<p class="prices"><span class="sale">' + money(deal.price) + '</span> ' +
    '<span class="usual">' + money(deal.usual) + '</span></p>' +
    '<p class="save">Save ' + money(saved) + ' (' + pct + '% off)</p>' +
    '<p class="note">' + esc(deal.note) + '</p>' +
    '<p class="meta">Checked ' + esc(CHECKED_AT) + ' · Source: ' + esc(deal.source) + '</p>' +
    '<a class="store-link" href="' + esc(deal.link) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' →</a>' +
    '</article>'
  );
}

function listHtml(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deals match those filters. Loosen the search or pick another store.</p>';
  }
  return deals.map(cardHtml).join('');
}

function detailHtml(deal) {
  const pct = discountPct(deal);
  const saved = dollarsSaved(deal);
  return (
    '<article class="detail">' +
    '<p><a class="back" href="#/">← Back to all deals</a></p>' +
    '<span class="signal ' + signalClass(deal.signal) + '">' + esc(deal.signal) + '</span>' +
    '<h2>' + esc(deal.name) + '</h2>' +
    '<p class="chips"><span class="chip store">' + esc(deal.store) + '</span>' +
    '<span class="chip">' + esc(deal.category) + '</span></p>' +
    '<p class="prices big"><span class="sale">' + money(deal.price) + '</span> ' +
    '<span class="usual">' + money(deal.usual) + '</span></p>' +
    '<p class="save">You save ' + money(saved) + ' — ' + pct + '% off the usual price.</p>' +
    '<h3>Why this is a deal</h3>' +
    '<p class="note">' + esc(deal.note) + '</p>' +
    '<h3>Checked</h3>' +
    '<p class="meta">Price read ' + esc(CHECKED_AT) + ' at the store’s own product page or a deals source naming the store. Source: ' + esc(deal.source) + '. Prices can change — confirm at checkout.</p>' +
    '<a class="store-link big" href="' + esc(deal.link) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' →</a>' +
    '</article>'
  );
}

function statsHtml(all) {
  const t = totals(all);
  const storeParts = Object.keys(t.stores).sort().map(function (s) {
    return esc(s) + ' ' + t.stores[s];
  });
  return (
    '<strong>' + t.count + ' deals</strong> · ' +
    '<strong>' + t.newLows + ' new lows</strong> · ' +
    '<strong>' + money(t.saved) + ' total savings</strong> · ' +
    esc(storeParts.join(' · '))
  );
}
