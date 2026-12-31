// views.js — makes the HTML of each page. Nothing here changes the page by itself: main.js does.
import { WORDS, LANGUAGES } from "./words.js";
import { esc, num } from "./html.js";
import { rhyme } from "./data.js";

const REPO = "https://github.com/jmazyar/Hafez";

export function header({ lang, page }) {
  const t = WORDS[lang];
  const link = (name) => `<a href="#/${name}"${page === name ? ' aria-current="page"' : ""}>${t[name]}</a>`;
  return `<a class="brand" href="#/"><img src="icons/mark-96.png" alt="" width="44" height="44"><strong>${t.name}</strong></a>
<nav aria-label="${t.name}">${["divan", "faal", "search"].map(link).join("")}</nav>
<select id="language" aria-label="${t.language}">${Object.entries(LANGUAGES).map(([id, name]) => `<option value="${id}" lang="${id}"${id === lang ? " selected" : ""}>${name}</option>`).join("")}</select>`;
}

/** A credit whose details show when it is clicked. */
const credit = (name, details) => `<details class="credit"><summary>${name}</summary><p>${details}</p></details>`;

export function footer({ lang }) {
  const t = WORDS[lang];
  return `<span>${t.by}</span>${credit(t.text, t.textBy)}${credit(t.dictionary, t.dictionaryBy)}${credit(t.meanings, t.meaningsBy)}${credit(t.pictures, t.picturesBy)}<a href="${REPO}">GitHub</a><a href="https://github.com/sponsors/jmazyar">${t.sponsor}</a>`;
}

/** The title of a poem: its own, or what it is and its number. */
export const titleOf = (poem, lang) => poem[lang] ?? `${WORDS[lang].one[poem.part]} ${num(poem.number, lang)}`;

const halves = ([a, b]) => `<span>${esc(a)}</span> <span>${esc(b)}</span>`;

/**
 * Couplets as in an old manuscript: ink in clouds of paper on gold, and the last couplet of a ghazal in the middle between two ornaments.
 * The couplets that close the stanzas (`refrains`) stand in the middle too. Every couplet can be reached: p0, p1, …  --long is the width of the longest half verse in em, which decides the size of the letters: a guess here, measured by fitVerses.
 */
export function verses(lines, { closing = false, ids = true, refrains = [] } = {}) {
  const long = Math.max(...lines.flat().map((h) => h.replace(/[\u064b-\u0652\u0654\u0670\u200c]/g, "").length)) * 0.46;
  const last = closing && lines.length > 2 ? lines.length - 1 : -1;
  return `<div class="verses persian" lang="fa" dir="rtl" style="--long:${long.toFixed(1)}">${lines.map((line, i) => `<p class="${i === last ? "couplet closing" : refrains.includes(i) ? "couplet refrain" : "couplet"}"${ids ? ` id="p${i}"` : ""}>${halves(line)}</p>`).join("")}</div>`;
}

/** Measures the verses in `root`, so that the longest half fills its cloud and none is broken. */
export async function fitVerses(root) {
  const font = '100px "Noto Nastaliq Urdu"';
  try { await document.fonts.load(font, "حافظ"); } catch { return; } // the guess stays
  const pen = document.createElement("canvas").getContext("2d");
  pen.font = font;
  for (const block of root.querySelectorAll(".verses")) {
    const long = Math.max(...[...block.querySelectorAll(".couplet > span")].map((half) => pen.measureText(half.textContent).width / 100));
    if (long > 0) block.style.setProperty("--long", long.toFixed(2));
  }
}

/** A page of the manuscript: the painted head with its title, the verses, and the flowers of the margin. */
export const folio = ({ title, level = "h1", dome = false, body }) => `<div class="folio"><div class="leaf">
<div class="${dome ? "head dome" : "head"}"><${level} class="cartouche">${title}</${level}></div>
${body}</div></div>`;

const bismillah = '<span lang="fa" dir="rtl">بسم الله الرحمن الرحیم</span>';

export function home({ divan, lang }) {
  const t = WORDS[lang];
  const first = divan.poems[0];
  return `<section class="hero"><img src="img/hero.webp" alt="${esc(t.heroAlt)}" width="1536" height="1024">
<div class="hero-text"><h1>${t.title}</h1><p>${t.sub}</p><div class="buttons">
<a class="button gold" href="#/faal">${t.takeFaal}</a><a class="button line-button" href="#/divan">${t.openDivan}</a><button type="button" class="button line-button" data-install>${t.install}</button></div></div></section>
<section class="opening"><h2>${t.opening}</h2>${folio({ title: bismillah, level: "p", dome: true, body: verses(first.lines, { closing: true, ids: false }) })}
<p class="buttons middle"><a class="button red" href="#/poem/${divan.poems[1].id}">${t.goOn}</a></p></section>
<section class="invite"><img src="img/cover.webp" alt="" width="1024" height="1536" loading="lazy"><div><h2>${t.faalTitle}</h2><p>${t.faalShort}</p><p class="buttons"><a class="button gold" href="#/faal">${t.takeFaal}</a></p></div></section>
<section class="paper"><h2>${t.partsTitle}</h2><ul class="parts">${divan.parts.map((p) => `<li><a href="#/divan/${p.id}"><strong>${t.parts[p.id]}</strong><small>${num(p.poems.length, lang)}</small><span>${t.partText[p.id]}</span></a></li>`).join("")}</ul></section>
<section class="offline"><div><h2>${t.offTitle}</h2><p>${t.offText}</p></div><div class="buttons"><button type="button" class="button gold" data-install>${t.install}</button></div></section>`;
}

/** The poems of one part by their first words; the ghazals by the letter of their rhyme, as in the old divans. */
export function divan({ divan: { parts }, lang, id }) {
  const t = WORDS[lang];
  const part = parts.find((p) => p.id === id);
  const item = (p) => `<li><a href="#/poem/${p.id}"><small>${esc(p[lang] ?? num(p.number, lang))}</small><span lang="fa" dir="rtl">${esc(p.lines[0][0])}</span></a></li>`;
  const list = (poems) => `<ol class="firsts">${poems.map(item).join("")}</ol>`;
  let body = list(part.poems);
  if (id === "g") {
    const letters = Map.groupBy ? Map.groupBy(part.poems, rhyme) : part.poems.reduce((m, p) => m.set(rhyme(p), [...(m.get(rhyme(p)) ?? []), p]), new Map());
    body = `<p class="intro">${t.byRhyme}</p><p class="letters" lang="fa">${[...letters.keys()].map((l) => `<button type="button" data-letter="${l}">${l}</button>`).join("")}</p>
${[...letters].map(([l, poems]) => `<section class="letter" id="letter-${l}"><h2 lang="fa" tabindex="-1">${l}</h2>${list(poems)}</section>`).join("")}`;
  }
  return `<section class="paper full"><h1>${t.divanTitle}</h1><p class="filter">${parts.map((p) => `<a href="#/divan/${p.id}"${p.id === id ? ' aria-current="true"' : ""}>${t.parts[p.id]}</a>`).join("")}</p>
<p class="intro">${t.partText[id]}</p>${body}</section>`;
}

/** The links to the previous and the next poem. Swiping follows them too (see swipe.js). */
const turn = ({ before, after, lang }) => `<nav class="turn">${before ? `<a class="button red-line" data-turn="prev" href="#/poem/${before.id}"><small>${WORDS[lang].prev}</small>${esc(titleOf(before, lang))}</a>` : "<span></span>"}${after ? `<a class="button red" data-turn="next" href="#/poem/${after.id}"><small>${WORDS[lang].next}</small>${esc(titleOf(after, lang))}</a>` : ""}</nav>`;

export function poem({ divan: { poems, at, parts }, poem: p, lang }) {
  const t = WORDS[lang];
  const i = at.get(p.id);
  return `<article class="page"><div class="tools"><a href="#/divan/${p.part}">${t.parts[p.part]}</a></div>
${folio({ title: esc(titleOf(p, lang)), dome: p === parts.find((x) => x.id === p.part).poems[0], body: verses(p.lines, { closing: p.part === "g", refrains: p.refrains }) })}${p.about ? `<p class="about" lang="fa" dir="rtl">${esc(p.about)}</p>` : ""}
<p class="hint">${t.wordHint}</p>
${turn({ before: poems[i - 1], after: poems[i + 1], lang })}<p class="hint swipe-hint">${t.swipe}</p></article>`;
}

/** Before the fortune: the wish, the words to Hafez, and the closed book. */
export function faal({ lang }) {
  const t = WORDS[lang];
  return `<section class="faal"><div class="faal-text"><h1>${t.faalTitle}</h1><p>${t.faalText}</p>
<ol class="steps"><li>${t.faalSteps[0]}</li><li>${t.faalSteps[1]}
<blockquote lang="fa" dir="rtl">ای حافظ شیرازی، تو محرم هر رازی<br>تو را به خدا و به شاخ نباتت قسم می‌دهم<br>که هرچه صلاح و مصلحت می‌بینی برایم آشکار کنی</blockquote>${t.vow ? `<p class="vow">${t.vow}</p>` : ""}</li><li>${t.faalSteps[2]}</li></ol></div>
<button type="button" class="book" data-open><span class="pages" aria-hidden="true"></span><img src="img/cover.webp" alt="" width="1024" height="1536"><b>${t.openBook}</b></button></section>`;
}

/** The fortune: the ghazal, what it says, and its witness. */
export function fortune({ poem: p, says, shahed, lang }) {
  const t = WORDS[lang];
  return `<article class="page fortune"><div class="tools"><a href="#/poem/${p.id}">${esc(titleOf(p, lang))}</a><button type="button" data-share="${p.id}">${t.share}</button></div>
${folio({ title: t.yourFaal, body: verses(p.lines, { closing: true }) })}
<section class="says"><h2>${t.says}</h2><p>${esc(says[lang])}</p><small>${t.saysNote}</small></section>
<section class="shahed"><h2>${t.shahed}</h2><p>${t.shahedText}</p>${verses(shahed.lines.slice(0, 1), { ids: false })}<p><a href="#/poem/${shahed.id}">${t.readWhole}</a></p></section>
<p class="hint">${t.wordHint}</p><p class="buttons middle"><a class="button red" href="#/faal">${t.another}</a></p></article>`;
}

const EXAMPLES = ["رند", "خرابات", "محتسب", "خرقه", "سالوس"]; // words of Hafez for the dictionary
/** The search page, with a note about the dictionary; after a search the note is folded. */
export function search({ lang, query }) {
  const t = WORDS[lang];
  return `<section class="paper full"><h1>${t.searchTitle}</h1><form id="search" role="search"><label for="q">${t.searchLabel}</label><div class="search-row"><input id="q" type="search" dir="auto" autocomplete="off" value="${esc(query)}"><button class="button red">${t.searchGo}</button></div></form><div id="explained"></div><p id="status" role="status"></p><div id="results"></div>
<details class="moein"${query ? "" : " open"}><summary><h2>${t.moeinTitle}</h2></summary>${t.moeinText.map((p) => `<p>${p}</p>`).join("")}
<p>${t.moeinTry} ${EXAMPLES.map((w) => `<a lang="fa" href="#/search/${encodeURIComponent(w)}">${w}</a>`).join(" ")}</p></details></section>`;
}

export const results = (list, lang) => (list.length ? `<h2>${WORDS[lang].inDivan}</h2><ul class="found">${list.map((r) => `<li><a href="#/poem/${r.poem.id}/${r.line}"><small>${esc(titleOf(r.poem, lang))}</small><span class="hit" lang="fa" dir="rtl">${halves(r.text)}</span></a></li>`).join("")}</ul>` : "");

/** The meaning of the word that is searched, with other words that begin like it. */
export function meaningCard(html, more, lang) {
  const t = WORDS[lang];
  const links = more.slice(0, 60).map((w) => `<a lang="fa" href="#/search/${encodeURIComponent(w)}">${esc(w)}</a>`).join(" ");
  return `<section class="meaning"><h2>${t.meaning}</h2>${html}${more.length ? `<details class="more-words"><summary>${t.moreWords(num(more.length, lang))}</summary><p dir="rtl">${links}</p></details>` : ""}</section>`;
}

export const message = (text, retry) => `<section class="paper full"><p>${text}</p>${retry ? `<p><button type="button" class="button red" data-retry>${retry}</button></p>` : ""}</section>`;

/** How to install the app; `ready`: the browser can do it itself, with one button. */
export function installHelp(lang, ready) {
  const t = WORDS[lang];
  return `<h2>${t.helpTitle}</h2><ul>${t.help.map((x) => `<li>${x}</li>`).join("")}</ul><form method="dialog" class="buttons"><button type="button" class="button gold" data-install${ready ? "" : " hidden"}>${t.install}</button><button class="button red">${t.close}</button></form>`;
}
