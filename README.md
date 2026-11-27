# Playbook — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/JACKETAGENT-ID/blackfriday-vocaine/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/JACKETAGENT-ID/blackfriday-vocaine/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

Playbook is a deal finder for shoppers hunting real Black Friday bargains in gaming, toys and sports. It lists 46 deals — consoles, games, controllers and headsets, LEGO sets, board games and home-gym gear — each with its product, store, sale price, usual price, discount, a link to the product at that store, and the time its price was checked.

Every deal on the page was found and checked by the maker on 27 November 2026, reading the price at the named store or in a deals roundup that names the store. Each deal also carries an honest verdict — **New low**, **Strong price** or **Routine sale** — with a one-line note on the evidence, so a true bargain is easy to tell from a routine markdown.

## How it works

- **Search** across product, store and category, and filter by category, store, minimum discount and verdict; sort by biggest discount, most dollars saved, lowest price or name.
- **Deal pages** (`#/deal/<id>`) show the full check: sale and usual price, discount and dollars saved, the verdict with its evidence, when the price was checked and where it was read.
- The site is plain static files under `app/` — no build step, no framework, no network request. Serve `app/` with any static server and open `index.html`; it works on desktop and on a phone.

## Layout

- `app/index.html` — page shell (header, mount point, footer)
- `app/deals.js` — the deal book: all 46 checked deals
- `app/filters.js` — pure filtering and sorting rules
- `app/render.js` — HTML builders for cards, the toolbar and the detail page
- `app/main.js` — page state, hash routing and the render loop
- `app/style.css` — the whole look, in one file
- `main.ts` — hands the site in: copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-frontend.ts` — the kit's library, unchanged

## Run it

```sh
# serve app/ and open http://localhost:8080
python3 -m http.server 8080 --directory app

# build the hand-in
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Prices were checked on 27 Nov 2026 and move fast on Black Friday — confirm the price at the store before you check out.
