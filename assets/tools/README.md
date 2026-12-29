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

## Checks (`check/`)

They need the browser of the tests (see above) and run from `assets/`:

```sh
node tools/check/live.mjs       # uses the published app in every language, and once without internet
node tools/check/pictures.mjs   # pictures of the pages in every language, on a computer and on a phone
node tools/check/poems.mjs      # looks for broken or cut verses in all poems, at four widths
```
