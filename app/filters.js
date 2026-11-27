// Pure deal filtering and sorting: no DOM here, so the rules can be read
// and tested on their own. Every function takes the deal list and returns
// a new list; nothing mutates the book.

export function discountOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.max(0, Math.round((deal.was - deal.price) * 100) / 100);
}

export function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (q === '') return true;
  const hay = `${deal.title} ${deal.store} ${deal.category} ${deal.verdict}`.toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function matchesCategory(deal, category) {
  return category === 'All' || deal.category === category;
}

export function matchesStore(deal, store) {
  return store === 'All' || deal.store === store;
}

export function matchesDiscount(deal, minimum) {
  return discountOf(deal) >= minimum;
}

export function matchesVerdict(deal, verdict) {
  return verdict === 'All' || deal.verdict === verdict;
}

export function applyFilters(deals, state) {
  return deals.filter(
    (deal) =>
      matchesQuery(deal, state.query) &&
      matchesCategory(deal, state.category) &&
      matchesStore(deal, state.store) &&
      matchesDiscount(deal, state.minDiscount) &&
      matchesVerdict(deal, state.verdict),
  );
}

const SORTERS = {
  discount: (a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a),
  saved: (a, b) => savedOf(b) - savedOf(a) || discountOf(b) - discountOf(a),
  price: (a, b) => a.price - b.price || discountOf(b) - discountOf(a),
  name: (a, b) => a.title.localeCompare(b.title),
};

export function applySort(deals, sortKey) {
  const sorter = SORTERS[sortKey] ?? SORTERS.discount;
  return [...deals].sort(sorter);
}

export function storeList(deals) {
  return [...new Set(deals.map((deal) => deal.store))].sort();
}

export function countByVerdict(deals) {
  const counts = { 'new-low': 0, strong: 0, routine: 0 };
  for (const deal of deals) counts[deal.verdict] += 1;
  return counts;
}
