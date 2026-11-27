// filters.js — one job: the pure maths and matching behind the finder.
// No DOM here, so every function can be reasoned about on its own.

function dollarsSaved(deal) {
  return deal.usual - deal.price;
}

function discountPct(deal) {
  if (deal.usual <= 0) return 0;
  return Math.round((1 - deal.price / deal.usual) * 100);
}

function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    deal.name.toLowerCase().includes(q) ||
    deal.store.toLowerCase().includes(q) ||
    deal.category.toLowerCase().includes(q)
  );
}

function matchesDiscount(deal, band) {
  if (band === 'all') return true;
  if (band === 'newlow') return deal.signal === 'NEW LOW';
  const pct = discountPct(deal);
  if (band === '50') return pct >= 50;
  if (band === '40') return pct >= 40;
  if (band === '30') return pct >= 30;
  return true;
}

function filterDeals(deals, state) {
  return deals.filter(function (deal) {
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'all' && deal.store !== state.store) return false;
    if (!matchesDiscount(deal, state.discount)) return false;
    if (!matchesQuery(deal, state.query)) return false;
    return true;
  });
}

function sortDeals(deals, sortKey) {
  const list = deals.slice();
  if (sortKey === 'pct') {
    list.sort(function (a, b) { return discountPct(b) - discountPct(a); });
  } else if (sortKey === 'saved') {
    list.sort(function (a, b) { return dollarsSaved(b) - dollarsSaved(a); });
  } else if (sortKey === 'low') {
    list.sort(function (a, b) { return a.price - b.price; });
  } else if (sortKey === 'high') {
    list.sort(function (a, b) { return b.price - a.price; });
  }
  return list;
}

function totals(deals) {
  let saved = 0;
  let newLows = 0;
  const stores = {};
  for (const deal of deals) {
    saved += dollarsSaved(deal);
    if (deal.signal === 'NEW LOW') newLows += 1;
    stores[deal.store] = (stores[deal.store] || 0) + 1;
  }
  return { count: deals.length, saved: saved, newLows: newLows, stores: stores };
}
