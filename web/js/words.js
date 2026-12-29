// words.js — the languages of the app: Persian is its main language. Every word of the interface is in words/LANGUAGE.js.
import ar from "./words/ar.js";
import en from "./words/en.js";
import fa from "./words/fa.js";
import ru from "./words/ru.js";
import tg from "./words/tg.js";
import zh from "./words/zh.js";

export const WORDS = { fa, en, tg, ar, ru, zh };
/** The languages in their own names, in the order of the menu. */
export const LANGUAGES = { fa: "فارسی", en: "English", tg: "Тоҷикӣ", ar: "العربية", ru: "Русский", zh: "中文" };
/** The languages written from right to left. */
export const RIGHT_TO_LEFT = ["fa", "ar"];
