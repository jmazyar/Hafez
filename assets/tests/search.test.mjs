// Tests for web/js/search.js. Run with:  cd assets && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { plain, matcher, searchPoems, numberIn } from "../../web/js/search.js";

const matches = (text, query) => matcher(query)(text);

test("Persian letters, vowel signs and half-spaces are compared in one form", () => {
  assert.equal(plain("كيخسرو"), plain("کیخسرو"));
  assert.equal(plain("می‌رود"), plain("میرود"));
  assert.ok(matches("اگر آن تُرکِ شیرازی به دست آرَد دلِ ما را", "ترک شیرازی"));
});

test("a word typed with a half-space is also found where its parts are written apart", () => {
  assert.ok(matches("شاخ نبات", "شاخ‌نبات"));
  assert.ok(!matches("نبات و شاخ", "شاخ‌نبات"));
  assert.ok(!matches("هر چه", "  "));
});

test("a couplet is found by words of both halves, with its place", () => {
  const poems = [{ id: "g1", lines: [["الف ب", "پ ت"], ["دلِ من", "جانِ تو"]] }];
  assert.deepEqual(searchPoems(poems, "دل جان").map((r) => [r.poem.id, r.line]), [["g1", 1]]);
  assert.deepEqual(searchPoems(poems, "نیست"), []);
});

test("a number finds a ghazal, in the digits of each language", () => {
  assert.equal(numberIn("۱۲"), 12);
  assert.equal(numberIn(" 255 "), 255);
  assert.equal(numberIn("غزل ۳"), 3);
  for (const typed of ["ghazal 3", "Ғазали 3", "الغزلية ٣", "Газель 3", "加扎勒 3"]) assert.equal(numberIn(typed), 3);
  assert.equal(numberIn("دل"), undefined);
  assert.equal(numberIn("0"), undefined);
});
