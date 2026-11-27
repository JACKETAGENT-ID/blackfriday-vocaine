// app.js — one job: wire the page together.
// State, events and the hash router live here; maths lives in
// filters.js and markup lives in render.js.

const state = { query: '', category: 'all', store: 'all', discount: 'all', sort: 'pct' };

function currentDealId() {
  const hash = window.location.hash || '#/';
  const m = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  return m ? m[1] : null;
}

function render() {
  const listEl = document.getElementById('deal-list');
  const detailEl = document.getElementById('deal-detail');
  const countEl = document.getElementById('result-count');
  const dealId = currentDealId();
  if (dealId) {
    const deal = DEALS.find(function (d) { return d.id === dealId; });
    if (deal) {
      listEl.innerHTML = '';
      detailEl.innerHTML = detailHtml(deal);
      countEl.textContent = 'One deal';
      document.title = deal.name + ' — Black Friday Deal Scout';
      window.scrollTo(0, 0);
      return;
    }
  }
  const shown = sortDeals(filterDeals(DEALS, state), state.sort);
  detailEl.innerHTML = '';
  listEl.innerHTML = listHtml(shown);
  countEl.textContent = shown.length + ' of ' + DEALS.length + ' deals';
  document.title = 'Black Friday Deal Scout — 33 checked deals';
}

function bind(id, key) {
  const el = document.getElementById(id);
  el.addEventListener('input', function () {
    state[key] = el.value;
    render();
  });
  el.addEventListener('change', function () {
    state[key] = el.value;
    render();
  });
}

function init() {
  document.getElementById('stats').innerHTML = statsHtml(DEALS);
  bind('q', 'query');
  bind('category', 'category');
  bind('store', 'store');
  bind('discount', 'discount');
  bind('sort', 'sort');
  window.addEventListener('hashchange', render);
  render();
}

document.addEventListener('DOMContentLoaded', init);
