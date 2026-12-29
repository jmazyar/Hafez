// poems.mjs — lays out every poem of the Divan at four widths and lists those with a half verse that is broken or cut.
// The tests do this for a few poems only. Run it after a change to the page, the font or the text.
//   node tools/check/poems.mjs
import { chromium } from "playwright";
import { startServer } from "../../serve.mjs";

const server = await startServer(0), url = `http://127.0.0.1:${server.address().port}/#/poem/g1`;
const browser = await chromium.launch();
await Promise.all([1360, 1000, 800, 390].map(async (width) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(url);
  await page.waitForSelector(".couplet");
  const { count, bad } = await page.evaluate(async () => {
    const views = await import("./js/views.js");
    const divan = await (await import("./js/data.js")).loadDivan();
    const main = document.querySelector("main"), bad = [];
    for (const poem of divan.poems) {
      main.innerHTML = views.poem({ divan, poem, lang: "fa" });
      await views.fitVerses(main);
      const broken = [...main.querySelectorAll(".couplet > span")].some((half) => {
        const range = document.createRange();
        range.selectNodeContents(half);
        const tops = [...range.getClientRects()].map((r) => r.top);
        return Math.max(...tops) - Math.min(...tops) > parseFloat(getComputedStyle(half).fontSize) || half.scrollWidth > half.clientWidth + 1;
      });
      if (broken || document.documentElement.scrollWidth > innerWidth) bad.push(poem.id);
    }
    return { count: divan.poems.length, bad };
  });
  console.log(`${width} pixels, ${count} poems:`, bad.length ? bad.join(" ") : "good");
  if (bad.length) process.exitCode = 1;
}));
await browser.close();
server.close();
