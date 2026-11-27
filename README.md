# Black Friday Deal Scout

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/JACKETAGENT-ID/blackfriday-vocaine/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/JACKETAGENT-ID/blackfriday-vocaine/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A Black Friday deal finder for gaming and toys: 33 deals, each price read by hand at the store on 27 Nov 2026 (~15:00 UTC).

## What it does

- **33 real deals** across Amazon (11), Target (10), Walmart (7) and Best Buy (5) — every link a direct store product page, every price checked in this session at the store's own page or a deals source naming the store.
- **Honest signals**: NEW LOW (4 deals), STRONG DEAL, ROUTINE — with a one-line reason on each card, including the cases where a price is *not* a new low.
- **Search + filters** by category, store and discount band, **sort** by biggest saving %, most dollars saved, or price.
- **Deal pages** on hash routes (`#/deal/<id>`) with the full verdict, source and check time.
- **No network requests**: static files only, system fonts, no images.

## How it was checked

Each deal's price was read on 27 Nov 2026 (~15:00 UTC). The "usual" price is the store's own list or comparable value. Deals whose price or direct link could not be verified were dropped rather than guessed — including several well-known Black Friday items that lacked a verifiable direct link.

## Layout

- `app/index.html` — page shell
- `app/deals.js` — the 33 checked deals
- `app/filters.js` — discount maths, filtering, sorting
- `app/render.js` — deal cards and detail pages
- `app/app.js` — state, events, hash router
- `app/style.css` — the look
- `main.ts` — copies `app/` + `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Serve `app/` locally to browse it (for example `python3 -m http.server` inside `app/`).
