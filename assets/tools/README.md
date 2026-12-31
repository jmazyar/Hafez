# Tools

These make the data and the pictures of the app. The app itself does not need them: their results are in `web/`.

## Texts (`text/`)

Python 3, nothing else to install.

```sh
cd assets/tools/text
python3 fetch.py             # downloads the sources to download/ (not kept in the repository)
python3 export.py            # web/data/divan.json and faal.json
python3 dictionary.py        # web/data/dictionary.json and moein.json; with --missing it lists the words without a meaning
```

- `src/faal/` has the reading of every ghazal for the faal, in Persian, English, Tajik, Arabic, Russian and Chinese. After a change, run `export.py`. [READINGS.md](text/READINGS.md) has the rules for writing and translating them, and says how to add a language.
- `src/glossary.txt`, `src/entries.txt` and `src/names.txt` have the words and names that the Moein dictionary lacks, and say which of its entries fit. After a change, run `dictionary.py`.

## Pictures (`paintings/`)

`pages/` has the originals, painted with AI (OpenAI Codex). `make.mjs` cuts and scales them for the app, with the browser of the tests:

```sh
cd assets && npm ci && npx playwright install chromium && node tools/paintings/make.mjs
```

The clouds around the verses, the vine between the columns and the blue points around the page are the SVG files in `web/img/`, drawn by hand.

## Pages for search engines (`pages.mjs`)

Search engines see the app as one page, since its addresses differ only after the `#`. `pages.mjs` makes a simple page for every poem (`web/poem/g1/`, …), a list of them (`web/poem/`) and `web/sitemap.xml`. The publish workflow runs it, so nothing has to be done after a change of the texts; the results are not kept in the repository. To see them on your computer: `node assets/tools/pages.mjs`, then open `/poem/` on the local server.

## Checks (`check/`)

They need the browser of the tests (see above) and run from `assets/`:

```sh
node tools/check/live.mjs       # uses the published app in every language, and once without internet
node tools/check/pictures.mjs   # pictures of the pages in every language, on a computer and on a phone
node tools/check/poems.mjs      # looks for broken or cut verses in all poems, at four widths
```
