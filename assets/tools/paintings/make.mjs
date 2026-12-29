// make.mjs — makes the pictures and icons of the app from the painted originals in pages/, and saves them in web/img and web/icons.
//   cd assets && npm ci && npx playwright install chromium && node tools/paintings/make.mjs
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";

const here = new URL("./", import.meta.url), web = new URL("../../../web/", import.meta.url);
const browser = await chromium.launch();
const page = await browser.newPage();

/** Draws on a canvas in the browser and saves it. `draw` gets the context, the original picture and the size. */
async function make(source, target, width, height, draw, quality = 0.84) {
  const data = await page.evaluate(async ([src, w, h, code, type, q]) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    new Function(`return ${code}`)()(context, image, w, h);
    return canvas.toDataURL(type, q).split(",")[1];
  }, [`data:image/webp;base64,${await readFile(new URL(`pages/${source}.webp`, here), "base64")}`, width, height, draw.toString(), target.endsWith("png") ? "image/png" : "image/webp", quality]);
  await writeFile(new URL(target, web), data, "base64");
  console.log(target, Math.round(data.length * 0.75 / 1024), "KB");
}

const whole = (c, i, w, h) => c.drawImage(i, 0, 0, w, h);
await make("hero", "img/hero.webp", 1536, 1024, whole, 0.8);
await make("cover", "img/cover.webp", 800, 1200, whole, 0.8);
await make("headpiece", "img/head.webp", 1400, 933, whole, 0.8);
// Only the panel with the title, for the poems that do not open a part of the Divan.
await make("headpiece", "img/panel.webp", 1400, 238, (c, i, w, h) => c.drawImage(i, 0, i.height * 0.745, i.width, i.height * 0.255, 0, 0, w, h));
await make("ornament", "img/ornament.webp", 360, 360, (c, i, w, h) => {
  c.filter = "contrast(1.18) saturate(1.08)"; // it is shown small, where fine lines of gold and blue would turn grey
  c.drawImage(i, 4, 4, i.width - 8, i.height - 8, 0, 0, w, h);
});
// The margin is painted once and mirrored below, so that it goes on without a seam on a page of any length.
await make("margin", "img/margin.webp", 420, 1260, (c, i, w, h) => {
  const part = [i.width * 0.17, i.height * 0.17, i.width * 0.66, i.height * 0.66, 0, 0, w, h / 2];
  c.filter = "brightness(.93) contrast(1.14) saturate(.88)";
  c.drawImage(i, ...part);
  c.translate(0, h);
  c.scale(1, -1);
  c.drawImage(i, ...part);
}, 0.78);

for (const size of [192, 512]) await make("icon", `icons/icon-${size}.png`, size, size, whole);
// More room around the bird, for phones that cut the icon into a circle.
await make("icon", "icons/maskable-512.png", 512, 512, (c, i, w, h) => {
  c.drawImage(i, 0, 0, 8, 8, 0, 0, w, h);
  c.drawImage(i, w * 0.09, h * 0.09, w * 0.82, h * 0.82);
});
await make("icon", "icons/mark-96.png", 96, 96, (c, i, w, h) => {
  c.arc(w / 2, h / 2, w / 2, 0, 7);
  c.fillStyle = "#d9b04a";
  c.fill();
  c.beginPath();
  c.arc(w / 2, h / 2, w / 2 - 4, 0, 7);
  c.clip();
  c.drawImage(i, 0, 0, w, h);
});
await browser.close();
