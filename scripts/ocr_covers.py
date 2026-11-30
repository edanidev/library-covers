#!/usr/bin/env python3
"""OCR new cover images, match them to the catalog, and publish the map.

Runs inside GitHub Actions on every push to covers/**. It:
  1. keeps the already-known filename -> book-id mapping,
  2. OCRs only newly added images (Arabic + English),
  3. fuzzy-matches the recognized text against catalog-index.json,
  4. writes cover-map.json and merges it into updates.json.

No token is read or stored by this script; the workflow commits with GITHUB_TOKEN.
"""
import argparse
import csv
import json
import os
import re
import unicodedata
import urllib.parse
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COVERS_DIR = ROOT / "covers"
MAP_FILE = ROOT / "cover-map.json"
INDEX_FILE = ROOT / "catalog-index.json"
UPDATES_FILE = ROOT / "updates.json"
OVERRIDES_FILE = ROOT / "overrides.csv"
REPORT_FILE = ROOT / "ocr-report.csv"

IMAGE_EXT = {".webp", ".jpg", ".jpeg", ".png"}


def normalize(text: str) -> str:
    s = unicodedata.normalize("NFKD", str(text or ""))
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = s.replace("ـ", "")
    for a, b in (
        ("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ى", "ي"),
        ("ؤ", "و"), ("ئ", "ي"), ("ة", "ه"),
    ):
        s = s.replace(a, b)
    for ar, en in zip("٠١٢٣٤٥٦٧٨٩", "0123456789"):
        s = s.replace(ar, en)
    s = re.sub(r"[^\w\u0600-\u06FF ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def arabic_ratio(s: str) -> float:
    if not s:
        return 0.0
    return sum("\u0600" <= ch <= "\u06FF" for ch in s) / len(s)


def meaningful(s: str) -> set:
    return {t for t in s.split() if len(t) >= 3 and not t.isdigit()}


def usable_ocr(text: str) -> bool:
    a = normalize(text)
    words = meaningful(a)
    return len(a) >= 10 and len(words) >= 2 and arabic_ratio(a) >= 0.25


def score(text: str, book: dict) -> float:
    a = normalize(text)
    title = normalize(book.get("t", ""))
    if not usable_ocr(a) or len(title) < 5 or arabic_ratio(title) < 0.4:
        return 0.0

    ta, tb = meaningful(a), meaningful(title)
    shared = ta & tb
    if not shared:
        return 0.0

    jaccard = len(shared) / max(1, len(ta | tb))
    seq = SequenceMatcher(None, a, title).ratio()
    base = 0.55 * jaccard + 0.45 * seq
    if title in a and len(title) >= 6:
        base = max(base, 0.95 if len(shared) >= max(1, len(tb) // 2) else 0.75)

    for field, weight in (("au", 0.75), ("ser", 0.70)):
        value = normalize(book.get(field, ""))
        if len(value) < 6 or arabic_ratio(value) < 0.4:
            continue
        vtokens = meaningful(value)
        vshared = ta & vtokens
        if not vshared:
            continue
        vscore = 0.55 * len(vshared) / max(1, len(ta | vtokens)) + 0.45 * SequenceMatcher(None, a, value).ratio()
        base = max(base, vscore * weight)
    return base


def make_ocr():
    try:
        import pytesseract
        from PIL import Image, ImageEnhance, ImageFilter, ImageOps
    except ImportError as exc:
        raise SystemExit("Missing OCR packages. Install: pip install pytesseract pillow") from exc

    def run(path: Path) -> str:
        with Image.open(path) as im:
            gray = ImageOps.autocontrast(im.convert("L"))
            gray = gray.resize((gray.width * 2, gray.height * 2), Image.Resampling.LANCZOS)
            gray = ImageEnhance.Contrast(gray).enhance(1.5)
            gray = gray.filter(ImageFilter.SHARPEN)
            return pytesseract.image_to_string(gray, lang="ara+eng", config="--psm 6")

    return run


def load_map() -> dict:
    if not MAP_FILE.exists():
        return {}
    data = json.loads(MAP_FILE.read_text(encoding="utf-8"))
    return {str(k): str(v) for k, v in data.items() if str(v).startswith("https://raw.githubusercontent.com/")}


def load_overrides() -> dict:
    if not OVERRIDES_FILE.exists():
        return {}
    out = {}
    with OVERRIDES_FILE.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            name = (row.get("file") or "").strip()
            bid = (row.get("id") or "").strip()
            if name and bid.isdigit():
                out[name] = int(bid)
    return out


def cover_url(filename: str) -> str:
    repo = os.environ.get("GITHUB_REPOSITORY", "edanidev/library-covers")
    branch = os.environ.get("GITHUB_REF_NAME", "main")
    owner, name = repo.split("/", 1)
    return (
        "https://raw.githubusercontent.com/"
        f"{urllib.parse.quote(owner)}/{urllib.parse.quote(name)}/"
        f"{urllib.parse.quote(branch)}/covers/{urllib.parse.quote(filename)}"
    )


def main() -> None:
    ap = argparse.ArgumentParser(description="OCR covers and update cover-map.json + updates.json")
    ap.add_argument("--threshold", type=float, default=0.58)
    ap.add_argument("--all", action="store_true", help="Re-OCR even already mapped files")
    ap.add_argument("--no-update", action="store_true", help="Do not write updates.json")
    args = ap.parse_args()

    books = json.loads(INDEX_FILE.read_text(encoding="utf-8"))
    by_id = {int(b["id"]): b for b in books}
    old_map = load_map()
    overrides = load_overrides()

    # filename -> id, recovered from the current map URLs
    seeded = {}
    for bid, url in old_map.items():
        seeded[urllib.parse.unquote(url.rsplit("/", 1)[-1])] = int(bid)

    files = sorted(
        p for p in COVERS_DIR.iterdir()
        if p.is_file() and p.suffix.lower() in IMAGE_EXT
    )
    final_map = {}
    used_ids = set()
    rows = []
    ocr = None

    for path in files:
        name = path.name
        url = cover_url(name)
        forced = overrides.get(name)

        if not args.all and (forced or name in seeded):
            bid = forced or seeded[name]
            final_map[str(bid)] = url
            used_ids.add(bid)
            rows.append([name, "seeded", bid, by_id.get(bid, {}).get("t", ""), "", "", url])
            continue

        if ocr is None:
            ocr = make_ocr()
        text = ocr(path)

        # اسم الملف غالباً يكون عنوان الكتاب؛ استخدمه كدليل عند ضعف OCR
        match_text = text
        if forced is None:
            hint = re.sub(r"[_-]+", " ", path.stem)
            hint_best = (0.0, None)
            for book in books:
                bid_book = int(book["id"])
                if bid_book in used_ids:
                    continue
                value = score(hint, book)
                if value > hint_best[0]:
                    hint_best = (value, bid_book)
            if hint_best[0] >= max(args.threshold, 0.75):
                match_text = hint

        if forced is not None:
            bid, title, score_value = forced, by_id.get(forced, {}).get("t", ""), 1.0
        else:
            ranked = []
            for book in books:
                bid_book = int(book["id"])
                if bid_book in used_ids:
                    continue
                value = score(match_text, book)
                if value >= args.threshold:
                    ranked.append((value, bid_book, book.get("t", "")))
            ranked.sort(key=lambda x: (-x[0], x[1]))
            if ranked:
                score_value, bid, title = ranked[0]
            else:
                score_value, bid, title = 0.0, None, ""

        if bid is not None and bid not in used_ids:
            final_map[str(bid)] = url
            used_ids.add(bid)
            status = "matched"
        else:
            status = "needs_review" if bid is None else "duplicate"
        rows.append([
            name, status, bid or "", title,
            f"{score_value:.3f}", re.sub(r"\s+", " ", text).strip()[:300], url,
        ])

    final_map = dict(sorted(final_map.items(), key=lambda kv: int(kv[0])))
    MAP_FILE.write_text(json.dumps(final_map, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with REPORT_FILE.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["file", "status", "book_id", "title", "score", "ocr_text", "url"])
        w.writerows(rows)

    if not args.no_update:
        updates = json.loads(UPDATES_FILE.read_text(encoding="utf-8"))
        updates["covers"] = final_map
        UPDATES_FILE.write_text(json.dumps(updates, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    counts = {}
    for row in rows:
        counts[row[1]] = counts.get(row[1], 0) + 1
    print("OCR report:", counts)
    print("Covers in map:", len(final_map))
    print("Needs review:", counts.get("needs_review", 0), "->", REPORT_FILE)


if __name__ == "__main__":
    main()
