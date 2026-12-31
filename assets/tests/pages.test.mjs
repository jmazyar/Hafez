// Tests of the pages for search engines (tools/pages.mjs). Run with:  cd assets && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { makePages, SITE } from "../tools/pages.mjs";

const web = new URL("../../web/", import.meta.url);
const files = makePages();
const pages = [...files].filter(([path]) => path.endsWith(".html"));
const poems = JSON.parse(readFileSync(new URL("data/divan.json", web), "utf8")).flatMap((part) => part.poems);

test("every poem has a page with all its verses, and a title and description of its own", () => {
  for (const { id, lines } of poems) {
    const html = files.get(`poem/${id}/index.html`);
    for (const half of lines.flat()) assert.ok(html.includes(`<span>${half}</span>`), `${id}: ${half}`);
  }
  for (const part of [/<title>(.+)<\/title>/, /<meta name="description" content="([^"]+)">/, /<link rel="canonical" href="([^"]+)">/]) {
    assert.equal(new Set(pages.map(([, html]) => html.match(part)[1])).size, poems.length + 1, String(part));
  }
  assert.ok(pages.every(([, html]) => !html.includes("undefined")));
});

test("the sitemap has the first page and each of these pages, by the address that the page gives itself", () => {
  const listed = [...files.get("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const own = pages.map(([path, html]) => {
    const address = html.match(/rel="canonical" href="([^"]+)"/)[1];
    assert.equal(address, SITE + path.replace("index.html", ""));
    return address;
  });
  assert.deepEqual(listed.sort(), [SITE, ...own].sort());
});

test("every link and file in these pages exists", () => {
  const known = new Set(poems.map((poem) => `#/poem/${poem.id}`).concat("", "#/divan", "#/faal", "#/search"));
  for (const [path, html] of pages) {
    for (const [, to] of html.matchAll(/(?:href|src|from)=? ?"([^"]+)"/g)) {
      const url = new URL(to, SITE + path);
      assert.ok(url.href.startsWith(SITE), `${path}: ${to}`);
      const file = url.pathname.slice(new URL(SITE).pathname.length);
      if (file === "") assert.ok(known.has(url.hash), `${path}: ${to}`);
      else assert.ok(files.has(`${file}index.html`) || (!file.endsWith("/") && existsSync(new URL(file, web))), `${path}: ${to}`);
    }
  }
});
