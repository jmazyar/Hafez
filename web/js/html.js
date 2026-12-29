// html.js — small helpers for making HTML, used by every page.
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const DIGITS = { fa: "fa", ar: "ar-EG" };
/** A number in the digits of the language, without separators. */
export const num = (n, lang) => (DIGITS[lang] ? n.toLocaleString(DIGITS[lang], { useGrouping: false }) : String(n));
