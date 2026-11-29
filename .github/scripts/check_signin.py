"""Check that every page that uses the database also loads the sign-in.

The database only answers Danni's and Brendon's signed-in Google accounts
(firestore.rules). The sign-in lives in /assets/pp-firebase.js and needs
Firebase's auth library on the page, loaded before it and at the same
version as the page's other Firebase scripts. A page that loads
pp-firebase.js without it gets no sign-in card, and every read and write it
makes is refused, so the page just looks broken.
"""

import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
SKIP_DIRS = {"node_modules", "worker", ".git"}
SDK_RE = re.compile(r'firebasejs/([0-9.]+)/firebase-(app|auth)-compat\.js')


def problems(text):
    if "pp-firebase.js" not in text:
        return []
    found = {kind: (m.start(), version) for m in SDK_RE.finditer(text)
             for version, kind in [m.groups()]}
    if "app" not in found:
        return ["loads pp-firebase.js but not firebase-app-compat.js"]
    if "auth" not in found:
        return ["is missing firebase-auth-compat.js"]
    out = []
    if found["auth"][1] != found["app"][1]:
        out.append(f"loads auth-compat {found['auth'][1]} with app-compat {found['app'][1]}")
    if found["auth"][0] > text.index("pp-firebase.js"):
        out.append("loads firebase-auth-compat.js after pp-firebase.js")
    return out


def main():
    pages = [
        p for p in sorted(REPO_ROOT.rglob("*.html"))
        if not SKIP_DIRS.intersection(p.relative_to(REPO_ROOT).parts)
    ]
    bad = [(p.relative_to(REPO_ROOT), msg) for p in pages
           for msg in problems(p.read_text(encoding="utf-8"))]
    using = sum("pp-firebase.js" in p.read_text(encoding="utf-8") for p in pages)

    print(f"Checked {using} page(s) that use the database")

    if bad:
        print("\nPage(s) without a working sign-in:")
        for path, msg in bad:
            print(f"  {path}: {msg}")
        print('\nEach needs <script src="https://www.gstatic.com/firebasejs/<version>/'
              'firebase-auth-compat.js"></script> right after its other Firebase tags.')
        sys.exit(1)

    print("Every one loads the sign-in.")


if __name__ == "__main__":
    main()
