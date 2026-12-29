"""Writes web/data/divan.json and web/data/faal.json.

    python3 export.py          (after fetch.py; then run dictionary.py)

src/faal/*.json   what each ghazal says as a fortune: { "g1": { "fa": …, "en": …, "tg": …, "ar": …, "ru": …, "zh": … }, … }
"""
import json
import re
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE / "../../../web/data"
# Ganjoor's name of a part -> its letter in this app, in the order in which they are shown.
PARTS = {"غزلیات": "g", "قصاید": "q", "حافظ": "m", "قطعات": "t", "رباعیات": "r", "اشعار منتسب": "a"}
TITLES = {
    "مثنوی (الا ای آهوی وحشی)": ("الا ای آهوی وحشی", "The Wild Deer", "Оҳуи ваҳшӣ", "الغزال الشارد", "Дикая лань", "野鹿"),
    "ساقی‌نامه": ("ساقی‌نامه", "The Book of the Cupbearer", "Соқинома", "كتاب الساقي", "Книга виночерпия", "斟酒人之书"),
}
PREFACE = "مقدّمهٔ جمع‌آورندهٔ دیوان حافظ"  # not by Hafez, but by the man who collected his poems


def tidy(text):
    """One form of each letter, and no signs that cannot be seen. The words, vowel marks and punctuation stay as they are."""
    text = re.sub("[\ufb50-\ufdff\ufe70-\ufefc]+", lambda m: unicodedata.normalize("NFKC", m[0]), text)
    text = re.sub("[\u00ad\u200e\u200f\u0640]", "", text).replace("ك", "ک").replace("ە", "ه").replace("ي", "ی").replace("\u00a0", " ")
    return re.sub(r"\s+", " ", text).strip(" \u200c")


def poem(p, letter, number):
    out = {"id": f"{letter}{number}"}
    name, _, about = p["title"].partition(" - ")
    if name in TITLES:
        out.update(zip(("fa", "en", "tg", "ar", "ru", "zh"), TITLES[name]))
    if about.strip():
        out["about"] = re.sub("^قصیدهٔ در", "در", about.strip())  # what Ganjoor says of the poem
    lines, refrains, half = [], [], None
    for v in p["verses"]:
        at, text = v["versePosition"], tidy(v["text"])
        if at in (0, 2):  # the first half; 2: of the couplet that closes a stanza
            assert half is None, p["title"]
            half = text
            if at == 2:
                refrains.append(len(lines))
        elif at in (1, 3):
            lines.append([half, text])
            half = None
        else:
            assert letter == "a", p["title"]  # a remark of the editors, not a verse
    assert half is None and lines and all(a and b for a, b in lines), p["title"]
    if refrains:
        out["refrains"] = refrains
    return {**out, "lines": lines}


def main():
    source = {c["title"]: c["poems"] for c in json.loads((HERE / "download/ganjoor.json").read_text())}
    assert set(source) == set(PARTS)
    divan = [{"id": letter, "poems": [poem(p, letter, i) for i, p in enumerate((p for p in source[title] if p["title"] != PREFACE), 1)]} for title, letter in PARTS.items()]
    (DATA / "divan.json").write_text(json.dumps(divan, ensure_ascii=False, separators=(",", ":")))
    print({p["id"]: (len(p["poems"]), sum(len(x["lines"]) for x in p["poems"])) for p in divan})
    faal = {}
    for path in sorted((HERE / "src/faal").glob("*.json")):
        faal.update(json.loads(path.read_text()))
    order = [p["id"] for p in divan[0]["poems"]]
    if missing := [g for g in order if g not in faal]:
        print(f"{len(missing)} ghazals have no fortune: {missing[:10]}")
    (DATA / "faal.json").write_text(json.dumps({g: faal[g] for g in order if g in faal}, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    main()
