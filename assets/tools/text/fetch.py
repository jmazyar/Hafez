"""Downloads the text of the Divan and the dictionary into download/. Run once, before export.py and dictionary.py.

    python3 fetch.py

The Divan: Ganjoor (the edition of Qazvini and Ghani). Dictionary: the Moein data set on Hugging Face (CC0).
"""
import json
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(__file__).parent / "download"
API = "https://api.ganjoor.net/api/ganjoor/"
MOEIN = "https://huggingface.co/datasets/Maani/MoeinPersi-Fa/resolve/main/MoeinDictionaryProcessed.jsonl"
HAFEZ = 9  # his number on Ganjoor


def load(url, tries=4):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
        except OSError:
            if i == tries - 1:
                raise
            time.sleep(1 + i)


def poem(number):
    data = json.loads(load(f"{API}poem/{number}?catInfo=false&rhymes=false&recitations=false&images=false&songs=false&comments=false&verseDetails=true&navigation=false"))
    return {"id": number, "title": data["title"], "url": data["fullUrl"], "verses": [{"text": v["text"], "versePosition": v["versePosition"]} for v in data["verses"]]}


def category(number):
    return json.loads(load(f"{API}cat/{number}?poems=true"))["cat"]


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    top = category(HAFEZ)
    parts = [category(c["id"]) for c in top["children"]] + [top]
    with ThreadPoolExecutor(6) as pool:
        divan = [{"title": c["title"], "poems": list(pool.map(poem, [p["id"] for p in c["poems"]]))} for c in parts]
    (OUT / "ganjoor.json").write_text(json.dumps(divan, ensure_ascii=False))
    print({c["title"]: len(c["poems"]) for c in divan})
    if not (OUT / "MoeinDictionaryProcessed.jsonl").exists():
        (OUT / "MoeinDictionaryProcessed.jsonl").write_bytes(load(MOEIN))
