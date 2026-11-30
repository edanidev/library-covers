#!/usr/bin/env python3
"""Poll the public cover-map.json and merge it into this repo's updates.json.

Used only when the site lives in a separate GitHub repo. Runs with the site
repo's own GITHUB_TOKEN; no cross-repo PAT is needed.
"""
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
UPDATES_FILE = ROOT / "updates.json"
OWNER = os.environ.get("COVER_OWNER", "edanidev")
REPO = os.environ.get("COVER_REPO", "library-covers")
BRANCH = os.environ.get("COVER_BRANCH", "main")
URL = (
    f"https://raw.githubusercontent.com/{OWNER}/{REPO}/{BRANCH}/cover-map.json"
)
RAW_RE = re.compile(
    r"^https://raw\.githubusercontent\.com/[^/]+/[^/]+/[^/]+/covers/[^/]+\.(webp|jpe?g|png)$",
    re.I,
)


def main() -> None:
    with urllib.request.urlopen(URL, timeout=30) as r:
        data = json.loads(r.read().decode("utf-8"))
    covers = {str(k): str(v) for k, v in data.items()}
    bad = [u for u in covers.values() if not RAW_RE.match(u)]
    if bad:
        raise SystemExit("Invalid cover URL(s): " + ", ".join(bad[:3]))

    updates = json.loads(UPDATES_FILE.read_text(encoding="utf-8"))
    if updates.get("covers") == covers:
        print("updates.json already current; nothing to commit")
        return
    updates["covers"] = covers
    UPDATES_FILE.write_text(
        json.dumps(updates, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("Merged", len(covers), "covers from", URL)


if __name__ == "__main__":
    main()
