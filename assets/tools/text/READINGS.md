# How the readings of the faal are written

`src/faal/readings.json` has one line for each ghazal, with a text in every language of the app. Persian is the original; the others are translated from it. These are the rules, for people and for AI. The tests check the letters and the length.

## The Persian reading

- 2 or 3 sentences, 25 to 45 words: first what this very ghazal says, through its own images, then what it tells the person who made a wish.
- It must fit this ghazal and no other. A sad ghazal gets an honest but kind reading: patience, hope or a caution.
- Claim nothing about the poem that is not in it.
- No promises of events, dates, money, marriage, healing or winning, no medical, legal or money advice, nothing frightening.
- Do not assume the sex, faith or relationships of the reader, and do not decide the sex of the beloved.
- Warm, simple Persian with «شما» and correct half-spaces. Vary the beginnings; no exclamation marks, no emoji.

## Translations

- Follow the Persian, add nothing, drop nothing important. It should read as if a good native writer had written it.
- Inside a text use the quotation marks of the language, never the plain " sign.

| | English | Tajik | Arabic | Russian | Chinese |
| --- | --- | --- | --- | --- | --- |
| The reader | you | шумо | respectful plural | вы, no forms that show the sex | 您 |
| Quotation marks | “…” | «…» | «…» | «…» | “…” |
| Hafez | Hafez | Ҳофиз | حافظ | Хафиз | 哈菲兹 |
| The beloved | the beloved | ёр | الحبيب | любимый человек, милый друг | 心上人 |
| God | God | Худо | الله | Бог | 真主 |
| ساقی | cupbearer | соқӣ | الساقي | виночерпий | 斟酒人 |
| صوفی | Sufi | сӯфӣ | الصوفي | суфий | 苏非 |
| زاهد | ascetic | зоҳид | الزاهد | аскет | 苦行者 |
| میخانه | tavern | майхона | الحانة | кабачок | 酒馆 |
| پیر مغان | Magian elder | пири муғон | شيخ الحانة | старец магов | 酒馆长老 |
| باد صبا | saba wind | боди сабо | ريح الصبا | утренний ветер | 晨风 |
| چنگ | harp | чанг | الجنك | чанг | 竖琴 |
| عنقا | the Anqa | Анқо | العنقاء | птица Анка | 神鸟 |
| سلیمان | Solomon | Сулаймон | سليمان | Сулейман | 苏莱曼 |
| جمشید | Jamshid | Ҷамшед | جمشيد | Джамшид | 贾姆希德 |
| خضر | Khizr | Хизр | الخضر | Хизр | 希兹尔 |
| یوسف | Joseph | Юсуф | يوسف | Юсуф | 优素福 |

- Arabic: only Arabic letters (ي ك ة ى, never ی ک گ چ پ ژ), no half-spaces, no tanwin mark (أيضا).
- Tajik: the literary language of Tajikistan, not Iranian Persian letter by letter.
- Chinese: full-width punctuation, no Latin letters.

## A new language

1. Add its text to every line of `src/faal/readings.json`, its titles to `TITLES` in `export.py`, and run `export.py`.
2. Add `web/js/words/LANGUAGE.js` with every key of `en.js`, and list it in `web/js/words.js`, `web/sw.js` and the preloads of `web/index.html`; add its fonts if it needs any.
3. Add it to the languages and letter checks in `assets/tests/data.test.mjs` and `app.test.mjs`, then run the tests and `tools/check/pictures.mjs`.
