// Tests of the Divan, the faal and the dictionary. Run with:  cd assets && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { WORDS } from "../../web/js/words.js";
import { plain } from "../../web/js/search.js";
import { rhyme } from "../../web/js/data.js";
import { openBook, witness } from "../../web/js/faal.js";
import { lookUp, lookUpComplete } from "../../web/js/dictionary.js";

const json = (path) => JSON.parse(readFileSync(new URL(path, new URL("../../web/", import.meta.url)), "utf8"));
const LANGS = ["fa", "en", "tg", "ar", "ru", "zh"];
const parts = json("data/divan.json");
const poems = parts.flatMap((p) => p.poems);
const ghazals = parts[0].poems;

test("every part of the Divan is there", () => {
  assert.deepEqual(parts.map((p) => [p.id, p.poems.length]), [["g", 495], ["q", 3], ["m", 2], ["t", 34], ["r", 42], ["a", 118]]);
  for (const part of parts) part.poems.forEach((p, i) => assert.equal(p.id, `${part.id}${i + 1}`));
  assert.equal(ghazals.reduce((n, p) => n + p.lines.length, 0), 4193);
});

test("every couplet has two halves in clean Persian letters", () => {
  for (const p of poems) {
    for (const line of p.lines) {
      assert.equal(line.length, 2, p.id);
      for (const half of line) assert.match(half, /^[\u0600-\u06ff\u200c «»!():.[\]]+$/, `${p.id}: ${half}`);
    }
    for (const r of p.refrains ?? []) assert.ok(p.lines[r], p.id);
  }
  for (const p of parts.find((x) => x.id === "r").poems) assert.equal(p.lines.length, 2, p.id);
});

test("well-known ghazals stand at their numbers", () => {
  const begins = (id, words) => assert.ok(plain(poems.find((p) => p.id === id).lines[0].join(" ")).startsWith(plain(words)), id);
  begins("g1", "الا یا ایها الساقی");
  begins("g3", "اگر آن ترک شیرازی");
  begins("g184", "دوش دیدم که ملایک");
  begins("g255", "یوسف گمگشته بازآید به کنعان");
});

test("the letters of the rhyme come in the order of the alphabet", () => {
  assert.equal([...new Set(ghazals.map(rhyme))].join(""), "ابتثجحخدرزسشعغفقکلمنوهی");
});

test("every ghazal has a reading of its own in every language", () => {
  const faal = json("data/faal.json");
  assert.deepEqual(Object.keys(faal), ghazals.map((g) => g.id));
  for (const [id, says] of Object.entries(faal)) {
    assert.match(says.fa, /^[\u0600-\u06ff\u200c\s«».():؛]+$/, id);
    assert.ok(!/[\u0600-\u06ff]/.test(says.en) && says.en.length > 80 && says.fa.length > 80, id);
    assert.deepEqual(Object.keys(says), LANGS, id);
    assert.match(says.tg, /^[А-ЯЁа-яёӢӣӮӯҒғҚқҲҳҶҷ\s«»—–.,:;?…-]{70,520}$/, id);
    assert.doesNotMatch(says.tg, /[цщыь]/i, id);
    assert.match(says.ar, /^[\u0621-\u063a\u0641-\u0652\s«»—–.،؛؟:…]{60,450}$/, id);
    assert.match(says.ru, /^[А-Яа-яЁё\s«»„“—–.,:;?…-]{70,520}$/, id);
    assert.match(says.zh, /^[\u4e00-\u9fff，。；：“”‘’、？《》…—·]{35,220}$/, id);
    assert.ok(says.fa.length < 420 && says.en.length < 460, `${id} is long`);
  }
  for (const lang of LANGS) assert.equal(new Set(Object.values(faal).map((s) => s[lang])).size, 495);
});

test("the faal opens any ghazal, evenly, and never the one before again", () => {
  const seen = new Map();
  for (let i = 0; i < 49500; i++) { const { id } = openBook(ghazals); seen.set(id, (seen.get(id) ?? 0) + 1); }
  assert.equal(seen.size, 495);
  assert.ok(Math.min(...seen.values()) > 45 && Math.max(...seen.values()) < 165);
  const few = ghazals.slice(0, 2);
  for (let i = 0; i < 50; i++) assert.equal(openBook(few, "g1").id, "g2");
});

test("the witness is the next ghazal, and the first one after the last", () => {
  assert.equal(witness(ghazals, ghazals[0]).id, "g2");
  assert.equal(witness(ghazals, ghazals[494]).id, "g1");
});

test("every language has every word of the interface", () => {
  const keys = (o, at = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? keys(v, `${at}${k}.`) : [at + k])).sort();
  assert.deepEqual(Object.keys(WORDS), LANGS);
  for (const lang of LANGS) assert.deepEqual(keys(WORDS[lang]), keys(WORDS.en), lang);
  for (const p of parts) for (const t of Object.values(WORDS)) assert.ok(t.parts[p.id] && t.one[p.id] && t.partText[p.id]);
});

const dictionary = json("data/dictionary.json");
test("the dictionary explains nearly every word of the Divan", () => {
  const words = poems.flatMap((p) => p.lines.flat()).join(" ").split(/[^\u0621-\u065f\u0670-\u06d3\u200c]+/).filter((w) => plain(w).length > 1);
  const unknown = words.filter((w) => { const f = lookUp(dictionary, w); return !f.name && !f.words.length; });
  assert.ok(unknown.length / words.length < 0.01, `${unknown.length} of ${words.length}: ${unknown.slice(0, 20).join(" ")}`);
});

test("words that Hafez uses in his own sense are explained so", () => {
  const meaning = (w) => lookUp(dictionary, w).words.flatMap((e) => e[3]).join(" ");
  assert.match(meaning("رند"), /زاهد/);
  assert.match(meaning("لعل"), /لب/);
  assert.match(meaning("مُغان"), /می‌فروشان/);
  assert.match(meaning("خرابات"), /میخانه/);
});

test("the complete Moein dictionary is there", () => {
  const moein = json("data/moein.json");
  assert.ok(moein.length > 35000);
  assert.ok(lookUpComplete(moein, "درویش", lookUp(dictionary, "درویش")).words.length);
});

test("Russian and Chinese put numbers into words correctly", () => {
  assert.deepEqual(["1", "2", "5", "11", "21", "112"].map((n) => WORDS.ru.found(n, false).split(" ").at(-1)), ["бейт", "бейта", "бейтов", "бейтов", "бейт", "бейтов"]);
  assert.match(WORDS.zh.found("3", false), /^找到 3 联/);
});
