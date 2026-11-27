// HTML builders for the deal finder: cards, the detail page and the
// toolbar. Every value from the deal book is escaped before it reaches
// the page, and every link out to a store is a plain anchor.

import { VERDICTS } from './deals.js';
import { discountOf, savedOf } from './filters.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

export function money(amount) {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function checkTime(iso) {
  const date = new Date(iso);
  return `${date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  })} UTC`;
}

export function verdictChip(verdict) {
  const info = VERDICTS[verdict];
  return `<span class="chip verdict-${verdict}" title="${escapeHtml(info.hint)}">${escapeHtml(info.label)}</span>`;
}

export function dealCard(deal) {
  const off = discountOf(deal);
  return `<article class="card">
  <div class="card-top">
    <span class="chip category">${escapeHtml(deal.category)}</span>
    ${verdictChip(deal.verdict)}
    <span class="off">−${off}%</span>
  </div>
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h2>
  <p class="store">${escapeHtml(deal.store)}</p>
  <p class="prices"><span class="now">${money(deal.price)}</span> <s>${money(deal.was)}</s> <span class="save">save ${money(savedOf(deal))}</span></p>
  <p class="note">${escapeHtml(deal.note)}</p>
  <p class="meta">Checked ${checkTime(deal.checked)}</p>
  <p class="actions"><a class="btn" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)}</a> <a class="btn ghost" href="#/deal/${encodeURIComponent(deal.id)}">Details</a></p>
</article>`;
}

export function dealList(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deal matches those filters. Loosen the search or clear a filter.</p>';
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function dealDetail(deal) {
  const off = discountOf(deal);
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="chip category">${escapeHtml(deal.category)}</span>
    ${verdictChip(deal.verdict)}
    <span class="off">−${off}%</span>
  </div>
  <h1>${escapeHtml(deal.title)}</h1>
  <dl>
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Sale price</dt><dd>${money(deal.price)}</dd>
    <dt>Usual price</dt><dd>${money(deal.was)}</dd>
    <dt>Discount</dt><dd>${off}% off — you save ${money(savedOf(deal))}</dd>
    <dt>Verdict</dt><dd>${escapeHtml(VERDICTS[deal.verdict].label)} — ${escapeHtml(VERDICTS[deal.verdict].hint)}. ${escapeHtml(deal.note)}</dd>
    <dt>Price checked</dt><dd>${checkTime(deal.checked)}</dd>
    <dt>Where the price was read</dt><dd>${escapeHtml(deal.source)}</dd>
  </dl>
  <p class="actions"><a class="btn" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)}</a> <a class="btn ghost" href="#/">Back to all deals</a></p>
  <p class="fineprint">Prices move fast on Black Friday — confirm the price at the store before you check out.</p>
</article>`;
}

export function notFound() {
  return '<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>';
}

export function toolbar(state, categories, stores) {
  const categoryOptions = ['All', ...categories]
    .map((c) => `<option value="${escapeHtml(c)}"${state.category === c ? ' selected' : ''}>${escapeHtml(c)}</option>`)
    .join('');
  const storeOptions = ['All', ...stores]
    .map((s) => `<option value="${escapeHtml(s)}"${state.store === s ? ' selected' : ''}>${escapeHtml(s)}</option>`)
    .join('');
  const discountOptions = [
    [0, 'Any discount'],
    [20, '20% off or more'],
    [40, '40% off or more'],
    [60, '60% off or more'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.minDiscount === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  const verdictOptions = [
    ['All', 'Any verdict'],
    ['new-low', 'New low'],
    ['strong', 'Strong price'],
    ['routine', 'Routine sale'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.verdict === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  const sortOptions = [
    ['discount', 'Biggest discount'],
    ['saved', 'Most dollars saved'],
    ['price', 'Lowest price'],
    ['name', 'Name A–Z'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  return `<div class="toolbar" role="search">
  <label class="search">Search <input id="q" type="search" placeholder="Try “LEGO”, “PS5” or “headset”" value="${escapeHtml(state.query)}"></label>
  <label>Category <select id="category">${categoryOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minDiscount">${discountOptions}</select></label>
  <label>Verdict <select id="verdict">${verdictOptions}</select></label>
  <label>Sort by <select id="sort">${sortOptions}</select></label>
</div>`;
}
