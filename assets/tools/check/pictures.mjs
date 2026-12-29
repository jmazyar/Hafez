// pictures.mjs — takes pictures of the pages in every language, on a computer and on a phone, to look at after a change.
//   node tools/check/pictures.mjs [languages] [addresses]      such as: ar,zh "#/faal/g3 #/search"
// It makes two sheets, one row for each language. (Chinese needs a Chinese font on the computer.)
import { chromium } from "playwright";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startServer } from "../../serve.mjs";
import { LANGUAGES } from "../../../web/js/words.js";

const languages = process.argv[2]?.split(",") ?? Object.keys(LANGUAGES);
const addresses = process.argv[3]?.split(" ") ?? ["#/", "#/divan", "#/poem/m1", "#/faal", "#/faal/g3", "#/search"];
const folder = await mkdtemp(join(tmpdir(), "hafez-pages-"));
const server = await startServer(0), url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();

for (const [name, width, height, shown] of [["computer", 1280, 860, 520], ["phone", 390, 844, 330]]) {
  const rows = [];
  for (const lang of languages) {
    const context = await browser.newContext({ viewport: { width, height } });
    await context.addInitScript((l) => localStorage.setItem("hafez.lang", JSON.stringify(l)), lang);
    rows.push(await Promise.all(addresses.map(async (address) => {
      const page = await context.newPage();
      await page.goto(url + address);
      await page.waitForSelector("main h1");
      await page.waitForTimeout(800); // fonts and pictures
      return (await page.screenshot()).toString("base64");
    })));
    await context.close();
  }
  const sheet = await browser.newPage({ viewport: { width: shown * addresses.length, height: 100 } });
  await sheet.setContent(`<body style="margin:0;font-size:0">${rows.map((row) => `<div style="white-space:nowrap">${row.map((picture) => `<img width="${shown}" src="data:image/png;base64,${picture}">`).join("")}</div>`).join("")}`);
  await sheet.waitForFunction(() => [...document.images].every((i) => i.complete));
  await writeFile(join(folder, `${name}.png`), await sheet.screenshot({ fullPage: true }));
  console.log(join(folder, `${name}.png`));
}
await browser.close();
server.close();
