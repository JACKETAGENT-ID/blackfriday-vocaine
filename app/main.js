// Wiring for the Playbook deal finder: page state, hash routing and the
// render loop. The list page is the finder; #/deal/<id> is one deal's
// full check. Filtering is client-side over the deal book, so the page
// works with no network at all.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { DEALS, CATEGORIES, CHECKED_LABEL } from './deals.js';
import { applyFilters, applySort, storeList, countByVerdict } from './filters.js';
import { toolbar, dealList, dealDetail, notFound, escapeHtml } from './render.js';

const app = document.getElementById('app');
const counts = countByVerdict(DEALS);

const state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  verdict: 'All',
  sort: 'discount',
};

function headerHtml() {
  return `<p class="lede">46 real Black Friday deals for players and builders — consoles, games, headsets, LEGO, board games and home-gym gear — each checked at its store on ${escapeHtml(CHECKED_LABEL)}. New lows: ${counts['new-low']} · Strong prices: ${counts.strong} · Routine sales: ${counts.routine}.</p>`;
}

function renderList() {
  const shown = applySort(applyFilters(DEALS, state), state.sort);
  document.title = 'Playbook — Black Friday Deal Finder';
  app.innerHTML = `<h1>Black Friday deal finder</h1>
${headerHtml()}
${toolbar(state, CATEGORIES, storeList(DEALS))}
<p class="count" id="count" aria-live="polite">Showing ${shown.length} of ${DEALS.length} deals</p>
${dealList(shown)}`;
  bindToolbar();
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  document.title = `${deal ? deal.title : 'Not found'} | Playbook`;
  app.innerHTML = deal ? dealDetail(deal) : notFound();
}

function bindToolbar() {
  const query = document.getElementById('q');
  query.addEventListener('input', () => {
    state.query = query.value;
    refreshResults();
  });
  for (const [id, key, parse] of [
    ['category', 'category', (v) => v],
    ['store', 'store', (v) => v],
    ['minDiscount', 'minDiscount', (v) => Number(v)],
    ['verdict', 'verdict', (v) => v],
    ['sort', 'sort', (v) => v],
  ]) {
    const control = document.getElementById(id);
    control.addEventListener('change', () => {
      state[key] = parse(control.value);
      refreshResults();
    });
  }
}

function refreshResults() {
  const shown = applySort(applyFilters(DEALS, state), state.sort);
  const count = document.getElementById('count');
  if (count) count.textContent = `Showing ${shown.length} of ${DEALS.length} deals`;
  const grid = app.querySelector('.grid');
  const empty = app.querySelector('.empty');
  if (grid) grid.outerHTML = dealList(shown);
  else if (empty) empty.outerHTML = dealList(shown);
  else renderList();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) renderDetail(decodeURIComponent(match[1]));
  else renderList();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
