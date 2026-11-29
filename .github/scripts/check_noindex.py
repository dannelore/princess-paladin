"""Check that every page asks search engines to leave it out.

The site is a private household site on a public address. Each page carries
<meta name="robots" content="noindex, ..."> so Google and friends drop it
from their results; a new page without the tag would quietly show up in
search. GitHub Pages can't send an X-Robots-Tag header, and a robots.txt
Disallow would stop crawlers from ever seeing the tag, so the tag on every
page is the whole mechanism, and this keeps it that way.
"""

import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
SKIP_DIRS = {"node_modules", "worker", ".git"}
ROBOTS_RE = re.compile(r'<meta\s+name="robots"\s+content="[^"]*noindex', re.I)


def main():
    pages = [
        p for p in sorted(REPO_ROOT.rglob("*.html"))
        if not SKIP_DIRS.intersection(p.relative_to(REPO_ROOT).parts)
    ]
    missing = [
        p.relative_to(REPO_ROOT) for p in pages
        if not ROBOTS_RE.search(p.read_text(encoding="utf-8"))
    ]

    print(f"Checked {len(pages)} page(s) for a noindex robots tag")

    if missing:
        print("\nPage(s) search engines could list:")
        for path in missing:
            print(f"  {path}")
        print('\nAdd <meta name="robots" content="noindex, nofollow"> to each one\'s <head>.')
        sys.exit(1)

    print("Every page has one.")


if __name__ == "__main__":
    main()
