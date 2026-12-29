// search.js — finds words in the Divan.

/** Text in the form it is compared in: no accents or vowel marks, one form of each Persian letter, no half-spaces. */
export function plain(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/[يىئ]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ؤ]/g, "و")
    .replace(/[ۀة]/g, "ه")
    .replace(/[\u200b-\u200f]/g, "")
    .replace(/[’‘'ʼ]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** A test for one query: whether every word of it begins a word of a text (or its parts at a half-space, written apart, do). */
export function matcher(query) {
  const wanted = query.split(/\s+/).flatMap((typed) => plain(typed).split(" ").filter(Boolean)
    .map((w) => [w, typed.includes("\u200c") && plain(typed.replaceAll("\u200c", " "))].filter(Boolean).map((form) => ` ${form}`)));
  return (...texts) => {
    if (!wanted.length) return false;
    const padded = texts.map((text) => ` ${plain(text)}`).join("");
    return wanted.every((forms) => forms.some((form) => padded.includes(form)));
  };
}

/** The couplets that hold every word: [{ poem, line, text }]. `line` counts from 0, as in addresses. */
export function searchPoems(poems, query) {
  const test = matcher(query);
  return poems.flatMap((poem) => poem.lines.flatMap((text, line) => (test(...text) ? [{ poem, line, text }] : [])));
}

/** The number in a query such as "12" or "غزل ۱۲", or nothing. */
export function numberIn(query) {
  const digits = query.replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660);
  return Number(/^\s*(?:غزل|ghazal|الغزلية|ғазали?|газель|加扎勒)?\s*(\d{1,3})\s*$/i.exec(digits)?.[1]) || undefined;
}
