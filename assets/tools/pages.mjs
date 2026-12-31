// pages.mjs — a page of its own for every poem, and the sitemap: for search engines, which see the app itself as one page
// (its addresses differ only after the #). The publish workflow runs it; the results are not kept in the repository.
//   node assets/tools/pages.mjs     → web/poem/index.html, web/poem/g1/index.html, …, web/sitemap.xml
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { WORDS } from "../../web/js/words.js";
import { esc, num } from "../../web/js/html.js";
import { folio, titleOf, verses } from "../../web/js/views.js";

export const SITE = "https://jmazyar.github.io/Hafez/";
const web = new URL("../../web/", import.meta.url);
const t = WORDS.fa;
const json = (path) => JSON.parse(readFileSync(new URL(path, web), "utf8"));
/** Without vowel marks, as people write in a search; for titles and descriptions. */
const bare = (text) => text.replace(/[\u064b-\u0652\u0670]/g, "");

/** A whole page. `up` leads from it to the first page of the app. */
const page = ({ path, up, title, description, body }) => `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#0c1c66">
<link rel="icon" href="${up}icons/mark-96.png" type="image/png">
<link rel="apple-touch-icon" href="${up}icons/icon-192.png">
<link rel="stylesheet" href="${up}css/fonts.css">
<link rel="stylesheet" href="${up}css/style.css">
</head>
<body>
<header id="top"><a class="brand" href="${up}"><img src="${up}icons/mark-96.png" alt="" width="44" height="44"><strong>${t.name}</strong></a>
<nav aria-label="${t.name}">${["divan", "faal", "search"].map((name) => `<a href="${up}#/${name}">${t[name]}</a>`).join("")}</nav></header>
<main id="main">${body}</main>
<script type="module">import { fitVerses } from "${up}js/views.js"; fitVerses(document);</script>
</body>
</html>
`;

/** Every file: its path in web/ → what is in it. */
export function makePages() {
  const parts = json("data/divan.json"), readings = json("data/faal.json"), files = new Map();
  const poems = parts.flatMap((part) => part.poems.map((poem, i) => ({ ...poem, part: part.id, number: i + 1 })));
  const link = (poem, kind, word) => (poem ? `<a class="button ${kind}" href="../${poem.id}/"><small>${word}</small>${esc(titleOf(poem, "fa"))}</a>` : "<span></span>");
  poems.forEach((poem, i) => {
    const name = titleOf(poem, "fa"), says = readings[poem.id]?.fa;
    files.set(`poem/${poem.id}/index.html`, page({
      path: `poem/${poem.id}/`, up: "../../",
      title: `${bare(poem.lines[0][0])} · ${name} · ${t.name}`,
      description: `${name}، ${t.name}: ${poem.lines.slice(0, 2).map((line) => bare(line.join(" / "))).join(" * ")}`,
      body: `<article class="page"><div class="tools"><a href="../">${t.divanTitle}، ${t.parts[poem.part]}</a></div>
${folio({ title: esc(name), dome: poem.number === 1, body: verses(poem.lines, { closing: poem.part === "g", refrains: poem.refrains }) })}${poem.about ? `<p class="about">${esc(poem.about)}</p>` : ""}
<p class="buttons middle"><a class="button gold" href="../../#/poem/${poem.id}">خواندن در برنامه، با معنی واژه‌ها</a></p>
${says ? `<section class="says"><h2>${t.says}</h2><p>${esc(says)}</p><small>${t.saysNote}</small></section>` : ""}
<nav class="turn">${link(poems[i - 1], "red-line", t.prev)}${link(poems[i + 1], "red", t.next)}</nav></article>`,
    }));
  });
  files.set("poem/index.html", page({
    path: "poem/", up: "../",
    title: `فهرست همهٔ شعرهای حافظ · ${t.name}`,
    description: `فهرست همهٔ شعرهای ${t.name}: ${parts.map((part) => t.parts[part.id]).join("، ")}.`,
    body: `<section class="paper full"><h1>${t.divanTitle}</h1>${parts.map((part) => `<section class="letter"><h2>${t.parts[part.id]}</h2><p class="intro">${t.partText[part.id]}</p>
<ol class="firsts">${part.poems.map((poem, i) => `<li><a href="${poem.id}/"><small>${esc(poem.fa ?? num(i + 1, "fa"))}</small><span>${esc(poem.lines[0][0])}</span></a></li>`).join("\n")}</ol></section>`).join("")}</section>`,
  }));
  const addresses = ["", "poem/", ...poems.map((poem) => `poem/${poem.id}/`)];
  files.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join("\n")}
</urlset>
`);
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = makePages();
  for (const [path, text] of files) {
    const file = new URL(path, web);
    mkdirSync(new URL("./", file), { recursive: true });
    writeFileSync(file, text);
  }
  console.log(`${files.size} files`);
}
