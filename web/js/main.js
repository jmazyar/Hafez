// main.js — starts the app: reads the address, shows the page for it, and answers clicks.
//
// Addresses:  #/  #/divan  #/divan/r (a part)  #/poem/g12  #/poem/g12/3 (its couplet 3, from 0)
//             #/faal  #/faal/g12 (this fortune)  #/search/words  #/install
import { WORDS, RIGHT_TO_LEFT } from "./words.js";
import { loadDivan, loadFaal, loadDictionary, loadMoein } from "./data.js";
import { searchPoems, numberIn } from "./search.js";
import { openBook, witness } from "./faal.js";
import { num } from "./html.js";
import * as views from "./views.js";
import { turnPagesIn } from "./swipe.js";
import { explainWordsIn, lookUp, lookUpComplete, meanings } from "./dictionary.js";

const $ = (selector) => document.querySelector(selector);
const main = $("#main");

/** Settings kept in this browser. Reading works without them, for example in a private window. */
const saved = {
  get(key) { try { return JSON.parse(localStorage.getItem(`hafez.${key}`)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(`hafez.${key}`, JSON.stringify(value)); } catch { /* not kept */ } },
};
const state = { lang: Object.hasOwn(WORDS, saved.get("lang")) ? saved.get("lang") : "fa" }; // Persian is the main language of the app
let turn = 0; // counts page changes, so a slow page never replaces a newer one
let shown; // the page on the screen
let installPrompt;
const closeMeaning = explainWordsIn(main, $("#meaning"), () => state.lang);

function route() {
  const [page = "", id = "", more = ""] = location.hash.replace(/^#\/?/, "").split("/");
  let text = id;
  try { text = decodeURIComponent(id); } catch { /* a broken address: used as it is */ }
  return { page, id: text, more };
}

/** Shows the page of the current address. With keepPlace, the page stays scrolled where it is (language changed). */
async function show({ keepPlace = false } = {}) {
  const mine = ++turn;
  closeMeaning();
  const { page, id, more } = route();
  const back = keepPlace ? { y: scrollY } : history.state?.place; // reached again with Back or Forward, or loaded again
  const { lang } = state;
  const t = WORDS[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = RIGHT_TO_LEFT.includes(lang) ? "rtl" : "ltr";
  $("#skip").textContent = t.skip;
  const typed = keepPlace && $("#q")?.value;
  const waiting = setTimeout(() => { if (mine === turn && !keepPlace) main.innerHTML = views.message(t.loading); }, 250);
  let html, title = t.name, after, tab = page;
  try {
    const divan = await loadDivan();
    if (mine !== turn) return;
    const poem = divan.poems[divan.at.get(id)];
    if (page === "") html = views.home({ divan, lang });
    else if (page === "divan" && (!id || divan.parts.some((p) => p.id === id))) { html = views.divan({ divan, lang, id: id || "g" }); title = id ? t.parts[id] : t.divanTitle; }
    else if (page === "poem" && poem) { html = views.poem({ divan, poem, lang }); title = views.titleOf(poem, lang); tab = "divan"; }
    else if (page === "faal" && !id) { html = views.faal({ lang }); title = t.faalTitle; }
    else if (page === "faal" && poem?.part === "g") {
      const says = (await loadFaal())[id];
      html = views.fortune({ poem, says, shahed: witness(divan.parts[0].poems, poem), lang });
      title = t.yourFaal;
    } else if (page === "search") { html = views.search({ lang, query: id }); title = t.searchTitle; after = () => runSearch(divan, id, mine).then(() => { if (back && mine === turn && scrollY < back.y) scrollTo(0, back.y); }); }
    html ??= views.message(t.missing);
  } catch (error) {
    console.error(error);
    html = views.message(t.failed, t.retry);
  }
  clearTimeout(waiting);
  if (mine !== turn) return;
  $("#top").innerHTML = views.header({ lang, page: tab });
  $("#foot").innerHTML = views.footer({ lang });
  main.innerHTML = html;
  views.fitVerses(main);
  // The first page also has its names in Persian and English, as search engines show them.
  document.title = title === t.name ? [...new Set([t.name, t.faalTitle, WORDS.en.name])].join(" · ") : `${title} · ${t.name}`;
  if (shown !== undefined && !keepPlace) main.focus({ preventScroll: true });
  shown = page;
  after?.();
  if (typed) $("#q").value = typed;
  const target = page === "poem" && more && !keepPlace ? document.getElementById(`p${more}`) : null;
  target?.classList.add("target");
  if (back) scrollTo(0, back.y);
  else if (target) target.scrollIntoView({ block: "center" });
  else scrollTo(0, 0);
}

// The place is kept with the page in the browser's history, for coming back to it.
const rememberPlace = () => { try { history.replaceState({ place: { y: scrollY } }, ""); } catch { /* too often: the one before stays */ } };
let scrolled;
addEventListener("scroll", () => { clearTimeout(scrolled); const mine = turn; scrolled = setTimeout(() => { if (mine === turn) rememberPlace(); }, 200); }, { passive: true });

const MOST = 200; // results shown
async function runSearch(divan, query, mine) {
  const { lang } = state;
  const t = WORDS[lang];
  if (!query.trim()) { $("#q").focus(); return; }
  const status = $("#status");
  const number = numberIn(query);
  if (number) {
    const poem = divan.parts[0].poems[number - 1];
    status.textContent = t.found(num(poem ? 1 : 0, lang), false);
    $("#results").innerHTML = views.results(poem ? [{ poem, line: 0, text: poem.lines[0] }] : [], lang);
    return;
  }
  if (!/[\u0600-\u06ff]/.test(query)) { status.textContent = t.onlyPersian; return; }
  const found = searchPoems(divan.poems, query);
  status.textContent = t.found(num(Math.min(found.length, MOST), lang), found.length > MOST);
  $("#results").innerHTML = views.results(found.slice(0, MOST), lang);
  try {
    const [words, moein] = await Promise.all([loadDictionary(), loadMoein()]);
    if (mine !== turn) return;
    const known = lookUpComplete(moein, query, lookUp(words, query));
    const unknown = !known.name && !known.words.length && !known.more.length && /\s/.test(query.trim()); // several words are no word to explain
    $("#explained").innerHTML = unknown ? "" : views.meaningCard(meanings(known, lang), known.more, lang);
  } catch (error) {
    console.error(error);
    if (mine === turn) $("#explained").textContent = t.failed;
  }
}

/** Opens the book of the fortune; the cover turns first. */
async function takeFaal(book) {
  if (book.classList.contains("open")) return;
  const mine = turn;
  book.classList.add("open");
  try {
    const [{ parts }] = await Promise.all([loadDivan(), loadFaal(), new Promise((done) => setTimeout(done, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100))]);
    if (mine !== turn) return; // the reader has gone to another page
    const { id } = openBook(parts[0].poems, saved.get("faal"));
    saved.set("faal", id);
    location.hash = `#/faal/${id}`;
  } catch (error) {
    console.error(error);
    if (mine === turn) main.innerHTML = views.message(WORDS[state.lang].failed, WORDS[state.lang].retry);
  }
}

const asText = (poem) => poem.lines.map((l) => l.join("\n")).join("\n\n");
async function copy(button, text) {
  const { copied } = WORDS[state.lang];
  try { await navigator.clipboard.writeText(text); button.textContent = copied; } catch { /* the browser does not allow it */ }
}

document.addEventListener("click", async (event) => {
  if (event.target.closest("a[href^='#']")) rememberPlace();
  const button = event.target.closest("button, #skip");
  for (const open of document.querySelectorAll(".credit[open]")) if (!open.contains(event.target)) open.open = false;
  if (!button) return;
  if (button.id === "skip") { event.preventDefault(); main.focus(); main.scrollIntoView(); return; }
  const { letter, share } = button.dataset;
  if (letter) {
    const heading = $(`#letter-${letter} h2`);
    heading.focus({ preventScroll: true });
    heading.scrollIntoView();
  } else if (share) {
    const { poems, at } = await loadDivan();
    const poem = poems[at.get(share)];
    const title = WORDS[state.lang].shareText, text = `${title}\n\n${asText(poem)}`;
    if (navigator.share) navigator.share({ title, text, url: location.href }).catch(() => { /* the reader changed their mind */ });
    else copy(button, `${text}\n\n${location.href}`);
  } else if ("open" in button.dataset) takeFaal(button);
  else if ("retry" in button.dataset) show();
  else if ("install" in button.dataset) install();
});
document.addEventListener("change", async ({ target }) => {
  if (target.id !== "language") return;
  state.lang = target.value;
  saved.set("lang", state.lang);
  await show({ keepPlace: true });
  $("#language").focus({ preventScroll: true });
});
document.addEventListener("submit", (event) => {
  if (event.target.id !== "search") return;
  event.preventDefault();
  const to = `#/search/${encodeURIComponent($("#q").value.trim())}`;
  if (location.hash === to) show();
  else location.hash = to;
});

function install() {
  if (installPrompt) {
    $("#install-help").close();
    const prompt = installPrompt;
    installPrompt = null; // the browser lets it be used once
    prompt.prompt();
    return;
  }
  showInstallHelp(state.lang);
}
function showInstallHelp(lang) {
  const dialog = $("#install-help");
  Object.assign(dialog, { lang, dir: RIGHT_TO_LEFT.includes(lang) ? "rtl" : "ltr", innerHTML: views.installHelp(lang, Boolean(installPrompt)) });
  if (!dialog.open) dialog.showModal();
}
/** The address #/install, for links from elsewhere: the first page with the way to install the app.
    A browser lets only a click inside the app install it. Someone new here reads this in the language of the browser. */
function followInstallLink() {
  if (route().page !== "install") return;
  history.replaceState(null, "", "#/");
  const own = navigator.language.slice(0, 2);
  showInstallHelp(saved.get("lang") ? state.lang : Object.hasOwn(WORDS, own) ? own : "en");
}
addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  const button = $("#install-help [data-install]");
  if (button) button.hidden = false;
});
addEventListener("hashchange", () => { followInstallLink(); if (/^#(\/|$)/.test(location.hash) || !location.hash) show(); });

turnPagesIn(main);
history.scrollRestoration = "manual";
followInstallLink();
show();
// Offline use: the files are kept by a service worker (sw.js).
// The installed app: the browser is asked not to clear its saved files when space runs low.
const keepFiles = () => navigator.storage?.persist?.().catch(() => { /* they stay as long as there is room */ });
addEventListener("appinstalled", keepFiles);
if (matchMedia("(display-mode: standalone)").matches) keepFiles();
if ("serviceWorker" in navigator) {
  // Looks for a new version when the app is opened and each time the reader comes back to it. The new version is loaded
  // in the background and shown once the app is out of sight, so that nothing changes while someone is reading.
  let updated = false;
  const before = navigator.serviceWorker.controller; // nothing on the first visit, which is no update
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    updated = Boolean(before);
    if (updated && document.visibilityState === "hidden") location.reload();
  });
  navigator.serviceWorker.register("sw.js").then((registration) => {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") registration.update().catch(() => { /* offline: later */ });
      else if (updated) location.reload();
    });
  }).catch(() => { /* works without, but only online */ });
}
