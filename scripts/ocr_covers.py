#!/usr/bin/env python3
"""Match cover images to the catalog and publish the public cover map.

Runs in GitHub Actions on every push to covers/**, overrides.csv,
catalog-index.json or this script. It:
  1. keeps the already-known filename -> book-id mappings,
  2. matches new images by filename first (uploads usually use the book title),
  3. falls back to multi-pass Arabic/English OCR with fuzzy catalog matching,
  4. writes cover-map.json, updates.json, ocr-report.csv and needs-review.md.

Exact filename matching means a correctly named upload never needs OCR or a
manual override. No token is read or stored here; the workflow commits with
GITHUB_TOKEN.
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
REVIEW_FILE = ROOT / "needs-review.md"
IGNORED_FILE = ROOT / "ignored-covers.txt"

IMAGE_EXT = {".webp", ".jpg", ".jpeg", ".png"}
GENERIC_PREFIX = re.compile(r"^(?:img|image|cover|scan|page|pic|sh)\s*[-_\s]*\d+\s*", re.I)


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
    # Arabic punctuation (؟ ، ؛ ...) lives inside the Arabic Unicode block.
    s = re.sub(r"[\u0609\u060a\u060c\u060d\u061b\u061e\u061f\u066a-\u066d]", " ", s)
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
    """Fuzzy score for OCR text against one catalog book."""
    a = normalize(text)
    title = normalize(book.get("t", ""))
    if not usable_ocr(a) or len(title) < 5 or arabic_ratio(title) < 0.4:
        return 0.0

    ta, tb = meaningful(a), meaningful(title)
    if not tb:
        return 0.0
    shared = ta & tb

    jaccard = len(shared) / max(1, len(ta | tb))
    seq = SequenceMatcher(None, a, title).ratio()
    base = 0.55 * jaccard + 0.45 * seq
    if title in a and len(title) >= 6:
        base = max(base, 0.95 if len(shared) >= max(1, len(tb) // 2) else 0.75)

    # OCR frequently drops or swaps one letter (حكايات -> حكايا, ودمنة -> ودضئة).
    # Accept a title when most of its meaningful words appear approximately.
    if shared and len(tb) >= 2:
        matched = sum(
            1 for token in tb
            if any(SequenceMatcher(None, token, cand).ratio() >= 0.82 for cand in ta)
        )
        coverage = matched / len(tb)
        if matched >= 2 and coverage >= 0.75:
            base = max(base, 0.55 + 0.42 * coverage)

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


def filename_score(stem: str, book: dict) -> float:
    """Score the uploaded filename (usually the book title) against the catalog.

    Deliberately independent of usable_ocr(): short but exact titles such as
    "حلم نور" must match without OCR.
    """
    hint = GENERIC_PREFIX.sub("", re.sub(r"[_-]+", " ", stem)).strip()
    h = normalize(hint)
    t = normalize(book.get("t", ""))
    if arabic_ratio(h) < 0.35 or len(h) < 4 or not t:
        return 0.0
    if h == t:
        return 1.0
    if len(t) >= 4 and (t in h or h in t):
        return 0.97

    ht, tt = meaningful(h), meaningful(t)
    shared = ht & tt
    if not shared:
        return 0.0
    jaccard = len(shared) / max(1, len(ht | tt))
    seq = SequenceMatcher(None, h, t).ratio()
    base = 0.60 * jaccard + 0.40 * seq
    if len(shared) >= max(1, int(len(tt) * 0.6)):
        base = max(base, 0.88)
    return base


def make_ocr():
    """Return a function that yields a few OCR passes for one image."""
    try:
        import pytesseract
        from PIL import Image, ImageEnhance, ImageFilter, ImageOps
    except ImportError as exc:
        raise SystemExit("Missing OCR packages. Install: pip install pytesseract pillow") from exc

    def run(path: Path) -> list:
        with Image.open(path) as im:
            rgb = im.convert("RGB")
        gray = ImageOps.autocontrast(rgb.convert("L"))
        g2 = gray.resize((gray.width * 2, gray.height * 2), Image.Resampling.LANCZOS)
        g3 = gray.resize((gray.width * 3, gray.height * 3), Image.Resampling.LANCZOS)
        color2 = rgb.resize((rgb.width * 2, rgb.height * 2), Image.Resampling.LANCZOS)
        thr = g3.point(lambda p: 255 if p > 150 else 0)
        tilt = g2.rotate(4, expand=True, fillcolor=255)
        passes = [
            ("gray2", ImageEnhance.Contrast(g2).enhance(1.5).filter(ImageFilter.SHARPEN), 6, "ara+eng"),
            ("thr3", thr, 6, "ara+eng"),
            ("thr3-ara", thr, 6, "ara"),
            ("thr3-11", thr, 11, "ara"),
            ("tilt", tilt, 11, "ara+eng"),
            ("tilt-ara", tilt, 11, "ara"),
            ("color2", ImageEnhance.Contrast(color2).enhance(1.4), 6, "ara+eng"),
        ]
        out = []
        for label, image, psm, lang in passes:
            try:
                text = pytesseract.image_to_string(image, lang=lang, config=f"--psm {psm}")
            except Exception:
                text = ""
            out.append((label, text))
        return out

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


def load_ignored() -> set:
    """Covers that are intentionally not published (duplicates of another file)."""
    if not IGNORED_FILE.exists():
        return set()
    return {
        line.strip() for line in IGNORED_FILE.read_text(encoding="utf-8-sig").splitlines()
        if line.strip() and not line.strip().startswith("#")
    }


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
    ap = argparse.ArgumentParser(description="Match covers and update cover-map.json + updates.json")
    ap.add_argument("--threshold", type=float, default=0.58)
    ap.add_argument("--all", action="store_true", help="Re-OCR even already mapped files")
    ap.add_argument("--no-update", action="store_true", help="Do not write updates.json")
    args = ap.parse_args()

    books = json.loads(INDEX_FILE.read_text(encoding="utf-8"))
    by_id = {int(b["id"]): b for b in books}
    old_map = load_map()
    overrides = load_overrides()
    ignored = load_ignored()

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

    # normalized title -> book ids, so an exact-title upload is resolved
    # without scanning the whole catalog (the normal path for big batches).
    title_index = {}
    for book in books:
        t = normalize(book.get("t", ""))
        if t:
            title_index.setdefault(t, []).append(int(book["id"]))

    for path in files:
        name = path.name
        url = cover_url(name)
        forced = overrides.get(name)
        title_of = lambda bid: by_id.get(bid, {}).get("t", "")

        if name in ignored:
            rows.append([name, "ignored", "", "", "", "", "", url])
            continue

        if not args.all and (forced or name in seeded):
            bid = forced or seeded[name]
            final_map[str(bid)] = url
            used_ids.add(bid)
            rows.append([name, "seeded", bid, title_of(bid), "", "map", "", url])
            continue

        hint = normalize(GENERIC_PREFIX.sub("", re.sub(r"[_-]+", " ", path.stem)).strip())
        if not args.all:
            exact_ids = [bid for bid in title_index.get(hint, ()) if bid not in used_ids]
            if len(exact_ids) == 1:
                bid = exact_ids[0]
                final_map[str(bid)] = url
                used_ids.add(bid)
                rows.append([name, "matched", bid, title_of(bid), "1.000", "filename", "", url])
                continue

        name_best = (0.0, None, "")  # score, id, title
        for book in books:
            bid_book = int(book["id"])
            if bid_book in used_ids:
                continue
            value = filename_score(path.stem, book)
            if value > name_best[0]:
                name_best = (value, bid_book, book.get("t", ""))

        # A clean filename is both stronger and far cheaper than OCR.
        ocr_best = (0.0, None, "", "")  # score, id, title, raw text
        if name_best[0] < 0.82:
            if ocr is None:
                ocr = make_ocr()
            for _label, text in ocr(path):
                for book in books:
                    bid_book = int(book["id"])
                    if bid_book in used_ids:
                        continue
                    value = score(text, book)
                    if value > ocr_best[0]:
                        ocr_best = (value, bid_book, book.get("t", ""), text)

        # A clean filename is stronger evidence than noisy OCR.
        if name_best[0] >= 0.82:
            score_value, bid, title, text, source = name_best[0], name_best[1], name_best[2], ocr_best[3], "filename"
        elif ocr_best[0] >= args.threshold:
            score_value, bid, title, text, source = ocr_best[0], ocr_best[1], ocr_best[2], ocr_best[3], "ocr"
        elif name_best[0] >= args.threshold:
            score_value, bid, title, text, source = name_best[0], name_best[1], name_best[2], ocr_best[3], "filename"
        else:
            score_value, bid, title, text, source = 0.0, None, "", ocr_best[3], ""

        if forced is not None:
            score_value, bid, title, source = 1.0, forced, title_of(forced), "override"

        if bid is not None and bid not in used_ids:
            final_map[str(bid)] = url
            used_ids.add(bid)
            status = "matched"
        else:
            status = "needs_review" if bid is None else "duplicate"
        rows.append([
            name, status, bid or "", title,
            f"{score_value:.3f}", source, re.sub(r"\s+", " ", text).strip()[:300], url,
        ])

    final_map = dict(sorted(final_map.items(), key=lambda kv: int(kv[0])))
    MAP_FILE.write_text(json.dumps(final_map, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with REPORT_FILE.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["file", "status", "book_id", "title", "score", "source", "ocr_text", "url"])
        w.writerows(rows)

    pending = [r for r in rows if r[1] in ("needs_review", "duplicate")]
    lines = [
        "# أغلفة تحتاج مراجعة",
        "",
        "هذه الصور لم تُطابق تلقائياً، لذلك لا تظهر في الموقع.",
        "لإظهار أي صورة:**أعد تسميتها بعنوان الكتاب الموجود في الفهرس**،",
        "أو أضف سطراً في `overrides.csv` بالصيغة `filename.webp,book_id` ثم ادفع التغيير؛",
        "وإن كانت الصورة مكررة لغلاف آخر فأضف اسمها إلى `ignored-covers.txt`.",
        "سيُعاد تشغيل المطابقة تلقائياً ويظهر الغلاف دون إعادة نشر للموقع.",
        "",
        "| الصورة | الحالة | أفضل نص مقروء |",
        "| --- | --- | --- |",
    ]
    for r in pending:
        preview = (r[6] or "").replace("|", "\\|")[:120]
        lines.append(f"| `{r[0]}` | {r[1]} | {preview} |")
    if not pending:
        lines.append("| — | لا يوجد | — |")
    REVIEW_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")

    if not args.no_update:
        updates = json.loads(UPDATES_FILE.read_text(encoding="utf-8"))
        updates["covers"] = final_map
        UPDATES_FILE.write_text(json.dumps(updates, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    counts = {}
    for row in rows:
        counts[row[1]] = counts.get(row[1], 0) + 1
    print("OCR report:", counts)
    print("Covers in map:", len(final_map))
    print("Needs review:", len(pending), "->", REVIEW_FILE)


if __name__ == "__main__":
    main()
