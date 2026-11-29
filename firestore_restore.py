"""Put documents back from a daily backup (see firestore_backup.py).

    python firestore_restore.py latest --docs questlog/danni-quest-log
    python firestore_restore.py 2026-11-20 --docs sidequest/ddv-quests,sidequest/ddv-todo
    python firestore_restore.py latest --docs all --write

BACKUP is a date (YYYY-MM-DD), "latest", or the path to a backup file.
--docs is a comma-separated list of collection/document paths, or "all".

Without --write it only previews: for each document it says whether the
live copy matches the backup, differs, or is missing. With --write it first
saves the live copies it's about to replace to restore-safety-<time>.json,
so a restore can itself be undone by restoring from that file, and then
replaces each document (and its subcollections) with the backup's version.

It never deletes: a document that's live but not in the backup is left
alone and reported. Usually run from the "Restore Firestore" workflow in
GitHub Actions, which has the service account; locally it needs
FIREBASE_SERVICE_ACCOUNT set the same way the backup does.
"""

import argparse
import base64
import datetime
import json
import os
import sys
from pathlib import Path

from firestore_backup import BACKUP_NAME_RE, backup_document, make_json_safe

BACKUP_DIR = Path("firestore_backups")


def find_backup(spec):
    """A date, "latest" or a path -> the backup file to read."""

    if spec == "latest":
        dated = sorted(
            p for p in BACKUP_DIR.glob("firestore-*.json")
            if BACKUP_NAME_RE.match(p.name)
        )
        if not dated:
            sys.exit(f"No backups in {BACKUP_DIR}/")
        return dated[-1]

    path = Path(spec)
    if path.is_file():
        return path

    path = BACKUP_DIR / f"firestore-{spec}.json"
    if path.is_file():
        return path

    sys.exit(f"No backup for {spec!r}: expected a date like 2026-11-20, "
             f"\"latest\", or a backup file path.")


def revive(value, db):
    """Undo make_json_safe: turn the backup's tagged values back into
    Firestore types."""

    if isinstance(value, dict):
        kind = value.get("__firestore_type__")
        if kind == "datetime":
            return datetime.datetime.fromisoformat(value["value"])
        if kind == "geopoint":
            from google.cloud.firestore_v1 import GeoPoint
            return GeoPoint(value["latitude"], value["longitude"])
        if kind == "reference":
            return db.document(value["path"])
        if kind == "bytes":
            return base64.b64decode(value["value"])
        return {key: revive(item, db) for key, item in value.items()}

    if isinstance(value, list):
        return [revive(item, db) for item in value]

    return value


def pick_docs(backup, spec):
    """--docs -> [(path, backed-up document)], in a stable order."""

    collections = backup["collections"]
    every = {
        f"{name}/{doc_id}": doc
        for name, docs in collections.items()
        for doc_id, doc in docs.items()
    }

    if spec.strip().lower() == "all":
        return sorted(every.items())

    wanted = [p.strip().strip("/") for p in spec.split(",") if p.strip()]
    if not wanted:
        sys.exit("--docs is empty: give collection/document paths, or all.")

    missing = [p for p in wanted if p not in every]
    if missing:
        known = "\n  ".join(sorted(every))
        sys.exit("Not in this backup: " + ", ".join(missing) +
                 f"\nDocuments it has:\n  {known}")

    return [(p, every[p]) for p in wanted]


def write_document(ref, doc, db):
    """Replace one document and its subcollections with the backup's."""

    if doc.get("exists") and doc.get("data") is not None:
        ref.set(revive(doc["data"], db))

    for sub_name, sub_docs in (doc.get("subcollections") or {}).items():
        for sub_id, sub_doc in sub_docs.items():
            write_document(ref.collection(sub_name).document(sub_id), sub_doc, db)


def restore(db, backup, spec, write, safety_dir=Path(".")):
    """Preview, or with write=True save the live copies and restore.
    Returns (lines to print, path of the safety file or None)."""

    chosen = pick_docs(backup, spec)
    lines, live_copies = [], {}

    for path, doc in chosen:
        ref = db.document(path)
        live = backup_document(ref.get())
        live_copies[path] = live

        if live == doc:
            state = "same as the backup"
        elif not live["exists"] and not live["subcollections"]:
            state = "missing now, would be recreated" if not write else "missing, recreated"
        else:
            state = "differs, would be replaced" if not write else "replaced"
        lines.append(f"  {path}: {state}")

    safety = None
    if write:
        stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H-%M-%SZ")
        safety = Path(safety_dir) / f"restore-safety-{stamp}.json"
        collections = {}
        for path, live in live_copies.items():
            name, doc_id = path.split("/", 1)
            collections.setdefault(name, {})[doc_id] = live
        safety.write_text(json.dumps(
            {"created_at": stamp, "collections": collections},
            indent=2, ensure_ascii=False), encoding="utf-8")

        for path, doc in chosen:
            if live_copies[path] != doc:
                write_document(db.document(path), doc, db)

    return lines, safety


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("backup", help='a date (YYYY-MM-DD), "latest", or a backup file')
    parser.add_argument("--docs", required=True,
                        help='comma-separated collection/document paths, or "all"')
    parser.add_argument("--write", action="store_true",
                        help="actually restore; without it, only preview")
    args = parser.parse_args()

    path = find_backup(args.backup)
    backup = json.loads(path.read_text(encoding="utf-8"))

    import firebase_admin
    from firebase_admin import credentials, firestore

    service_account = json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])
    firebase_admin.initialize_app(credentials.Certificate(service_account))
    db = firestore.client()

    print(f"Backup: {path} (taken {backup.get('created_at', 'unknown')})")
    print("Restoring:" if args.write else "Preview only, nothing written:")
    lines, safety = restore(db, backup, args.docs, args.write)
    print("\n".join(lines))

    if safety:
        print(f"\nThe live copies from just before this restore are in {safety}.")
        print("To undo it, restore from that file.")
    else:
        print("\nRun again with --write (or tick \"Write\" in the workflow) to restore.")


if __name__ == "__main__":
    main()
