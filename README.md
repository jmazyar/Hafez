# <img src="web/icons/icon-192.png" width="36" height="36" alt="" align="top"> دیوان حافظ · Divan of Hafez

<div dir="rtl">

**خواجه شمس‌الدین محمد حافظ شیرازی** (سدهٔ هشتم هجری) بزرگ‌ترین غزل‌سرای زبان فارسی است. او را «لسان‌الغیب» می‌خوانند و ایرانیان در شب یلدا، نوروز و هنگام دودلی با دیوان او فال می‌گیرند.

> الا یا ایها الساقی ادر کأسا و ناولها  
> که عشق آسان نمود اول ولی افتاد مشکل‌ها

در این برنامه همهٔ شعرهای دیوان را، در برگ‌هایی به شیوهٔ نسخه‌های خطی کهن، همراه با **فال حافظ** و **فرهنگ فارسی معین** می‌یابید.

</div>

**Hafez of Shiraz** (14th century) is the great master of the Persian ghazal. Iranians call him the Tongue of the Unseen, and on Yalda night, at Nowruz or in times of doubt they open his Divan to ask for guidance.

This app has all the poems of the Divan in the original Persian, on pages like those of an old illuminated manuscript, with the **faal** and the **Moein dictionary**. The interface is in Persian and English; the poems are not translated.

<p align="center">
  <a href="https://jmazyar.github.io/Hafez/"><img alt="Open in your browser" src="https://img.shields.io/badge/Open%20in%20your%20browser-1D2F7E?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <a href="https://github.com/jmazyar/Hafez/releases/latest/download/Hafez-web.zip"><img alt="Download for offline use" src="https://img.shields.io/badge/Offline%20copy%20(ZIP)-7C2320?style=for-the-badge&logo=github&logoColor=white"></a>
</p>

<p align="center">
  <img src="assets/screenshots/poem.webp" width="720" alt="The first ghazal under a painted headpiece, its lines in clouds of paper on gold">
</p>

<details>
<summary>More screenshots</summary>

<p align="center">
  <img src="assets/screenshots/phone.webp" height="420" alt="A ghazal on a phone">
  <img src="assets/screenshots/phone-word.webp" height="420" alt="The meaning of a word, opened by tapping it">
  <img src="assets/screenshots/phone-faal.webp" height="420" alt="The reading of a faal and its witness on a phone">
  <br>
  <img src="assets/screenshots/home.webp" width="720" alt="The first page: Hafez with a book in a garden at night">
  <img src="assets/screenshots/faal.webp" width="720" alt="The closed book, waiting for a wish">
  <img src="assets/screenshots/divan.webp" width="720" alt="The ghazals by the last letter of their rhyme">
  <img src="assets/screenshots/search.webp" width="720" alt="A word in the Moein dictionary, and where it stands in the Divan">
  <img src="assets/screenshots/faal-english.webp" width="720" alt="The faal in English">
</p>

</details>

## The Divan

| Part | Poems |
| --- | --- |
| Ghazals · غزلیات | 495 |
| Qasidas · قصاید | 3 |
| Masnavis · مثنوی‌ها (The Wild Deer, The Book of the Cupbearer) | 2 |
| Short pieces · قطعات | 34 |
| Quatrains · رباعیات | 42 |
| Attributed poems · اشعار منتسب | 118 |

The ghazals are in the order of the last letter of the rhyme, as in the old divans. The attributed poems were ascribed to Hafez, but it is not certain that they are his.

## The faal

As in Iran: make a wish and tell it to no one, speak to Hafez («ای حافظ شیرازی، تو محرم هر رازی…»), and open the book. One of the 495 ghazals opens by chance, each as likely as any other. Below it stand a short reading (تعبیر) and the **witness** (شاهد فال), the beginning of the next ghazal in the Divan. A faal can be shared.

The readings were written with AI from each ghazal and are meant for pleasure. The answer itself is the ghazal.

## The dictionary

Tap any word of a poem to see its meaning in Persian. The search page looks words up in the complete Moein dictionary (about 36,000 entries) and shows where they stand in the Divan. A number, such as ۱۲, finds that ghazal.

## Open it

Open [jmazyar.github.io/Hafez](https://jmazyar.github.io/Hafez/). Nothing else is needed. To keep it like an app, with its own icon and offline use:

- **Android (Chrome):** menu **⋮ → Install app** or **Add to Home screen**.
- **iPhone and iPad (Safari):** **Share → Add to Home Screen**.
- **Windows, macOS, Linux (Chrome or Edge):** the **نصب برنامه** (Install the app) button on the first page, or the install icon in the address bar.

After the first visit the app also opens without internet (about 9 MB). To use it without GitHub Pages, download the [offline copy](https://github.com/jmazyar/Hafez/releases/latest/download/Hafez-web.zip), unzip it and serve the folder with any static web server, such as `python3 -m http.server`. A browser does not run the app's modules from a page opened as a plain file.

## Sources

- **Poems:** the Divan as it stands on [Ganjoor](https://ganjoor.net/hafez), with its vowel marks and punctuation. The old preface by the collector of the poems is left out, since it is not by Hafez.
- **Readings of the faal:** written for this app with AI (Claude and OpenAI Codex). Corrections are welcome.
- **Dictionary:** the Persian dictionary of Mohammad Moein, from a [data set](https://huggingface.co/datasets/Maani/MoeinPersi-Fa) that its publisher marks as CC0. Small words, old forms, names and Arabic words that it lacks were added for this app.
- **Pictures:** the illumination, the pictures and the icon were painted with AI (OpenAI Codex) in the manner of old Persian manuscripts.
- **Fonts:** Alegreya, Alegreya Sans, Noto Nastaliq Urdu and Vazirmatn, under the [SIL Open Font License](web/fonts/OFL.txt).

Found a mistake? Please [open an issue](https://github.com/jmazyar/Hafez/issues). Sister apps: [Saadi](https://github.com/jmazyar/Saadi) and the [Shahnameh](https://github.com/jmazyar/Shahnameh).

## Support

If you like the app, you can support it through [GitHub Sponsors](https://github.com/sponsors/jmazyar) or [PayPal](https://paypal.me/JMazyar).

## License

The code, the pictures and the readings are under the [MIT License](LICENSE). The poems of Hafez are in the public domain. The fonts have their own license, named above.

For the code, the tests and how to publish a new version, see [assets/README.md](assets/README.md).
