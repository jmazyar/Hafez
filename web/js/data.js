// data.js — the Divan of Hafez.
//
// data/divan.json       [{ id, poems: [{ id, fa, en, tg, ar, ru, zh, lines: [[half, half], …] }] }]: the parts of the Divan and their poems.
//                         `fa`, `en`, `tg`, `ar`, `ru` and `zh` are titles, only for poems that have one; the others have their number. `url` is the page on Ganjoor.
// data/faal.json        what a ghazal says as a fortune, written for this app: { poem id: { fa, en, tg, ar, ru, zh } }
// data/dictionary.json  the meaning of the words of the Divan, in Persian (see dictionary.js)
// data/moein.json       the complete Moein dictionary, for the search page
//
// The parts are g (ghazals), q (qasidas), m (masnavis), t (pieces), r (quatrains) and a (attributed). A poem is "g12".
import { plain } from "./search.js";

const files = new Map();
/** A file, loaded once. */
function json(path) {
  if (!files.has(path)) {
    const loading = fetch(path).then((response) => {
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      return response.json();
    });
    loading.catch(() => files.delete(path)); // so that trying again really tries again
    files.set(path, loading);
  }
  return files.get(path);
}

/** The last letter of the rhyme. The old divans are in this order. */
export const rhyme = (poem) => plain(poem.lines[0][1]).at(-1);

let divan;
/** The whole Divan: { parts, poems, at: poem id → its place in poems }. Every poem also has its `part` and its `number` in it. */
export async function loadDivan() {
  if (divan) return divan;
  const parts = await json("data/divan.json");
  for (const part of parts) part.poems.forEach((poem, i) => Object.assign(poem, { part: part.id, number: i + 1 }));
  const poems = parts.flatMap((p) => p.poems);
  divan = { parts, poems, at: new Map(poems.map((p, i) => [p.id, i])) };
  return divan;
}
export const loadFaal = () => json("data/faal.json");
/** The meaning of the words of the Divan (see dictionary.js). */
export const loadDictionary = () => json("data/dictionary.json");
/** The complete dictionary: [[headword, vowels, kind, [meaning, …]], …]. */
export const loadMoein = () => json("data/moein.json");
