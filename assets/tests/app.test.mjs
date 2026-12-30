// Browser tests of the app. Run with:  cd assets && npm test
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startServer } from "../serve.mjs";

let server, browser, url, page, errors;
before(async () => {
  server = await startServer(0); // any free port
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });
async function open(hash = "", { lang, ...options } = {}) {
  page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options });
  page.setDefaultTimeout(10000);
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (lang) await page.addInitScript((l) => { if (!localStorage.getItem("hafez.lang")) localStorage.setItem("hafez.lang", JSON.stringify(l)); }, lang);
  await page.goto(url + hash);
  await page.waitForSelector("main h1");
}
const go = (hash) => page.evaluate((h) => { location.hash = h; }, hash);
afterEach(async () => { if (page) { await page.context().close(); page = null; assert.deepEqual(errors, []); } });

test("starts in Persian, right to left; English can be chosen and is remembered", async () => {
  await open("", { locale: "en-US" });
  assert.equal(await page.getAttribute("html", "dir"), "rtl");
  assert.equal(await page.locator(".hero h1").innerText(), "حافظ");
  assert.equal(await page.title(), "دیوان حافظ · فال حافظ · Divan of Hafez"); // as in index.html
  await page.selectOption("#language", "en");
  await page.waitForSelector('html[dir="ltr"]');
  await page.reload();
  assert.equal(await page.locator(".hero h1").innerText(), "Hafez");
});

test("the first page shows the first ghazal, and leads to the parts of the Divan", async () => {
  await open();
  assert.equal(await page.locator(".opening .couplet").count(), 7);
  assert.equal(await page.locator(".parts li").count(), 6);
  assert.ok(await page.locator(".hero [data-install]").isVisible());
  await page.click('.parts a[href="#/divan/r"]');
  await page.waitForFunction(() => document.querySelectorAll(".firsts li").length === 42);
});

test("the ghazals are listed by letter; a letter leads to its place, and Back returns there", async () => {
  await open("#/divan");
  assert.equal(await page.locator(".firsts li").count(), 495);
  await page.click('[data-letter="م"]');
  await page.waitForFunction(() => Math.abs(document.querySelector("#letter-م h2").getBoundingClientRect().top) < 40);
  await page.click("#letter-م .firsts a >> nth=0");
  await page.waitForSelector(".folio");
  await page.goBack();
  await page.waitForSelector(".letters");
  await page.waitForFunction(() => scrollY > 1000);
});

test("a ghazal: two columns with the last couplet in the middle, and pages that turn", async () => {
  await open("#/poem/g1");
  assert.equal(await page.locator("h1").innerText(), "غزل ۱");
  const box = (s) => page.locator(s).boundingBox();
  const [a, b] = [await box("#p0 span:nth-child(1)"), await box("#p0 span:nth-child(2)")];
  assert.ok(a.x > b.x + b.width - 1 && Math.abs(a.y - b.y) < 2, "the first half stands at the right");
  const [c, d] = [await box(".closing span:nth-child(1)"), await box(".closing span:nth-child(2)")];
  assert.ok(Math.abs(c.x - d.x) < 2 && d.y > c.y + 20);
  await page.keyboard.press("ArrowLeft"); // a Persian book goes on to the left
  await page.waitForFunction(() => document.querySelector("h1").innerText === "غزل ۲");
  await page.click('[data-turn="prev"]');
  await page.waitForFunction(() => document.querySelector("h1").innerText === "غزل ۱");
});

test("the search page tells about the dictionary, with words to try; the note folds after a search", async () => {
  await open("#/search", { lang: "en" });
  assert.match(await page.locator(".moein").innerText(), /Mohammad Moein[\s\S]*36,000/);
  await page.click('.moein a >> text="خرابات"');
  await page.waitForSelector("#explained .meaning");
  assert.equal(await page.inputValue("#q"), "خرابات");
  assert.equal(await page.locator(".moein").getAttribute("open"), null);
});

test("a swipe goes to the next or the previous ghazal, in the direction of the language", async () => {
  await open("#/poem/g5", { lang: "fa", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const touch = await page.context().newCDPSession(page);
  const swipe = async (from, to, time, id) => {
    await page.waitForSelector(".couplet");
    const point = (x) => [{ x, y: 500 }];
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(from) });
    for (let i = 1; i <= 8; i++) { await page.waitForTimeout(time / 8); await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(from + (to - from) * i / 8) }); }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForFunction((n) => location.hash === `#/poem/${n}` && document.querySelector("h1").innerText.match(/\p{N}+/u)[0].replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660) === n.slice(1), id);
  };
  for (const lang of ["fa", "en", "ar", "zh"]) {
    await page.selectOption("#language", lang);
    await page.waitForFunction((l) => document.documentElement.lang === l, lang);
    const [right, left] = [[100, 300], [300, 100]];
    const [on, back] = ["fa", "ar"].includes(lang) ? [right, left] : [left, right];
    await swipe(...on, 200, "g6");
    await swipe(...back, 900, "g5"); // slowly
  }
});

for (const width of [390, 800, 1280]) {
  test(`no verse is broken or cut, and nothing hangs over the side: ${width} pixels`, async () => {
    await open("#/poem/g43", { viewport: { width, height: 900 } });
    for (const id of ["g43", "g374", "q1", "m2", "a45", "r1"]) {
      await go("#/divan"); // no couplets there, so the next ones are those of this poem
      await page.waitForSelector(".letters");
      await go(`#/poem/${id}`);
      await page.waitForSelector(".couplet");
      await page.waitForTimeout(150); // the verses are measured
      const broken = await page.evaluate(() => [...document.querySelectorAll(".couplet > span")].filter((e) => {
        const r = document.createRange(); r.selectNodeContents(e);
        const tops = [...r.getClientRects()].map((x) => x.top);
        return Math.max(...tops) - Math.min(...tops) > parseFloat(getComputedStyle(e).fontSize) || e.scrollWidth > e.clientWidth + 1;
      }).map((e) => e.textContent));
      assert.deepEqual(broken, [], id);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
    }
  });
}

test("a faal: the wish, the opened book, the ghazal with its reading and witness", async () => {
  await open("#/faal");
  assert.match(await page.locator("blockquote").innerText(), /ای حافظ شیرازی/);
  await page.click("[data-open]");
  await page.waitForSelector(".fortune");
  const id = Number(/#\/faal\/g(\d+)$/.exec(page.url())[1]);
  assert.ok(id >= 1 && id <= 495);
  assert.ok((await page.locator(".says p").innerText()).length > 80);
  assert.equal(await page.locator(".shahed a").getAttribute("href"), `#/poem/g${(id % 495) + 1}`);
  const verse = await page.locator("#p0").innerText();
  await page.reload(); // the same faal again
  assert.equal(await page.locator("#p0").innerText(), verse);
  await page.click('.middle a[href="#/faal"]');
  await page.waitForSelector("[data-open]");
});

test("leaving while the book opens does not pull the reader back", async () => {
  await open("#/faal");
  await page.click("[data-open]");
  await page.click('#top a[href="#/divan"]');
  await page.waitForSelector(".letters");
  await page.waitForTimeout(1300);
  assert.match(page.url(), /#\/divan$/);
});

test("the faal in English has an English reading; only ghazals are fortunes", async () => {
  await open("#/faal/g1", { lang: "en" });
  assert.match(await page.locator(".says p").innerText(), /^[^\u0600-\u06ff]+$/);
  await go("#/faal/r1");
  await page.waitForFunction(() => /nothing at this address/.test(document.querySelector("main").innerText));
});

for (const [lang, title, letters, dir] of [["tg", "Девони Ҳофиз", /[а-я]/, "ltr"], ["ar", "ديوان حافظ", /[ء-ي]/, "rtl"], ["ru", "Диван Хафиза", /[а-я]/, "ltr"], ["zh", "哈菲兹诗集", /[\u4e00-\u9fff]/, "ltr"]]) {
  test(`every page in ${lang}: its own words and direction, nothing over the side of a phone`, async () => {
    await open("", { lang, viewport: { width: 390, height: 844 } });
    for (const hash of ["#/", "#/divan", "#/divan/a", "#/poem/a1", "#/poem/m1", "#/faal", "#/faal/g1", "#/search", `#/search/${encodeURIComponent("دل")}`]) {
      await go(hash);
      await page.waitForFunction((h) => (location.hash === h) && document.querySelector("main h1"), hash);
      await page.waitForTimeout(150);
      assert.deepEqual(await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir]), [lang, dir]);
      assert.match(await page.title(), new RegExp(title));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), hash);
      assert.ok(!/undefined|\bNaN\b/.test(await page.locator("body").innerText()), hash);
    }
    await go("#/faal/g1");
    await page.waitForSelector(".says p");
    assert.match(await page.locator(".says p").innerText(), letters);
  });
}

test("a click on a word shows its meaning; Escape or a click outside closes it", async () => {
  await open("#/poem/g2");
  await page.waitForTimeout(200);
  const at = await page.locator("#p1 span").first().evaluate((e) => { // دلم ز صومعه بگرفت
    const i = e.textContent.indexOf("صومعه"), r = document.createRange();
    r.setStart(e.firstChild, i + 1); r.setEnd(e.firstChild, i + 3);
    const b = r.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2];
  });
  await page.mouse.click(...at);
  await page.waitForSelector("#meaning[open]");
  assert.match(await page.locator("#meaning").innerText(), /صومعه[\s\S]*عبادتگاه/);
  await page.locator("#meaning .word-text").click(); // inside: it stays open
  assert.ok(await page.locator("#meaning").isVisible());
  await page.keyboard.press("Escape");
  await page.waitForSelector("#meaning", { state: "hidden" });
  for (const outside of [[5, 300], [640, 20]]) { // beside the page, and in the header
    await page.mouse.click(...at);
    await page.waitForSelector("#meaning[open]");
    await page.mouse.click(...outside);
    await page.waitForSelector("#meaning", { state: "hidden" });
  }
});

test("the search finds couplets, meanings and numbers, and marks the couplet", async () => {
  await open("#/search");
  await page.fill("#q", "ترک شیرازی");
  await page.keyboard.press("Enter");
  await page.click('#results a[href="#/poem/g3/0"]');
  await page.waitForSelector("#p0.target");
  await go(`#/search/${encodeURIComponent("رند")}`);
  await page.waitForSelector(".meaning .entry");
  await go(`#/search/${encodeURIComponent("۲۵۵")}`);
  await page.waitForSelector('#results a[href="#/poem/g255/0"]');
});

test("a faal can be shared, copied where the browser has no share menu; a wrong address says so", async () => {
  await open("#/faal/g1", { permissions: ["clipboard-read", "clipboard-write"] });
  await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await page.click("[data-share]");
  await page.waitForFunction(() => document.querySelector("[data-share]").textContent === "رونوشت برداشته شد");
  assert.equal((await page.evaluate(() => navigator.clipboard.readText())).split("\n\n").length, 9);
  await go("#/poem/g999");
  await page.waitForFunction(() => /چیزی نیست/.test(document.querySelector("main").innerText));
});

test("the install link opens the way to install, in English for someone new, and a button when the browser can do it", async () => {
  await open("#/install", { locale: "ru-RU" });
  const dialog = page.locator("#install-help[open]"), button = dialog.locator("[data-install]");
  assert.match(await dialog.innerText(), /Install the app/);
  assert.equal(await dialog.getAttribute("dir"), "ltr");
  assert.equal(await page.getAttribute("html", "lang"), "fa"); // the app itself stays in Persian
  assert.equal(await page.evaluate(() => location.hash), "#/");
  await page.evaluate(() => {
    globalThis.asked = 0;
    dispatchEvent(Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt: () => { globalThis.asked++; } }));
  });
  await button.click();
  assert.equal(await page.evaluate(() => globalThis.asked), 1);
  assert.equal(await dialog.count(), 0);
  await page.click(".hero [data-install]"); // inside the app it is in the language of the app
  assert.match(await dialog.innerText(), /نصب برنامه/);
  assert.equal(await dialog.getAttribute("dir"), "rtl");
  await page.keyboard.press("Escape");
  await page.selectOption("#language", "ru");
  await page.goto("about:blank");
  await page.goto(`${url}#/install`); // a chosen language is kept
  assert.match(await dialog.innerText(), /Установить приложение/);
});

test("it opens without internet after the first visit", async () => {
  await open();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await page.context().setOffline(true);
  await go("#/faal/g5");
  await page.reload();
  await page.waitForSelector(".fortune .says");
  for (const lang of ["zh", "ar", "fa"]) { // the other languages, all poems and the complete dictionary as well
    await page.selectOption("#language", lang);
    await page.waitForFunction((l) => document.documentElement.lang === l, lang);
    await go("#/poem/a118");
    await page.waitForSelector(".couplet");
    await go(`#/search/${encodeURIComponent("سالوس")}`);
    await page.waitForSelector("#explained .entry");
    await page.waitForSelector("#results li");
    await go("#/faal/g5");
    await page.waitForSelector(".says p");
  }
});
