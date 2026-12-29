// faal.js — the fortune: opening the Divan at random, as is done in Iran.
//
// The reader makes a wish, asks Hafez, and opens the book. The ghazal on the page is the answer,
// and the beginning of the ghazal after it is its witness (shahed).

/** A whole number from 0 to n - 1, each equally likely. */
function chance(n) {
  const most = Math.floor(2 ** 32 / n) * n;
  const [value] = crypto.getRandomValues(new Uint32Array(1));
  return value < most ? value % n : chance(n);
}

/** A ghazal by chance; not the one before again. */
export function openBook(ghazals, before) {
  const others = ghazals.filter((g) => g.id !== before);
  return others[chance(others.length)];
}

/** The ghazal that follows, as witness; after the last one comes the first. */
export const witness = (ghazals, poem) => ghazals[(ghazals.indexOf(poem) + 1) % ghazals.length];
