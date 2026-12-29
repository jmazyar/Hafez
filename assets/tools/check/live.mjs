// live.mjs — uses the published app as a reader would, in every language, and once without internet.
//   node tools/check/live.mjs [address]
import { chromium } from "playwright";
import { LANGUAGES, WORDS } from "../../../web/js/words.js";

const url = process.argv[2] ?? "https://jmazyar.github.io/Hafez/";
const browser = await chromium.launch();

async function check(lang) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript((l) => localStorage.setItem("hafez.lang", JSON.stringify(l)), lang);
  const page = await context.newPage(), problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  let version = "";
  try {
    await page.goto(url);
    await page.waitForSelector("main h1");
    if (await page.locator("main h1").innerText() !== WORDS[lang].title) problems.push("the first page is in another language");
    version = (await page.locator("#foot").innerText()).match(/\d+\.\d+\.\d+/)?.[0] ?? "no version";
    await page.goto(`${url}#/poem/g3`);
    await page.waitForSelector(".couplet");
    await page.goto(`${url}#/faal/g3`);
    await page.waitForSelector(".says p");
    await page.goto(`${url}#/search/${encodeURIComponent("رند")}`);
    await page.waitForSelector("#explained .meaning");
    await page.waitForSelector("#results li");
    if (lang === "fa") {
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
      await context.setOffline(true);
      await page.goto(`${url}#/faal/g7`);
      await page.reload();
      await page.waitForSelector(".says p");
    }
  } catch (error) { problems.push(error.message.split("\n")[0]); }
  await context.close();
  console.log(lang, version, problems.length ? problems.join("; ") : "good");
  if (problems.length) process.exitCode = 1;
}

const languages = Object.keys(LANGUAGES);
while (languages.length) await Promise.all(languages.splice(0, 3).map(check)); // three at a time, to be gentle with the network
await browser.close();
