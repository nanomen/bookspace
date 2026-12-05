"""Import a personal folder of chapter Markdown files produced from a book."""
import argparse
import json
import re
import uuid
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("source", type=Path)
parser.add_argument("--id", required=True)
parser.add_argument("--limit", type=int)
parser.add_argument("--library", type=Path, default=Path(__file__).resolve().parents[1] / "public/books")
args = parser.parse_args()
if not re.fullmatch(r"[a-z0-9-]+", args.id):
    parser.error("Use lowercase letters, digits or hyphens for the book id.")
if args.limit is not None and args.limit < 1:
    parser.error("--limit must be positive")

root = args.library
destination = root / args.id
destination.mkdir(parents=True, exist_ok=True)
book = json.loads((args.source / "book.json").read_text())
chapters = []
for item in book["chapters"][:args.limit]:
    chapter_id = Path(item["file"]).stem
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", chapter_id):
        raise ValueError("Invalid chapter id")
    path = destination / f"{chapter_id}.md"
    chunks = re.split(r"\n\s*\n", (args.source / item["file"]).read_text().strip())
    if chunks and chunks[0].startswith("# "):
        chunks.pop(0)
    blocks = []
    for number, chunk in enumerate(chunks, 1):
        explicit = re.match(r"^<!-- p:([\w-]+) -->\s*\n", chunk)
        if explicit:
            block_id = explicit.group(1)
            chunk = chunk[explicit.end():]
        else:
            block_id = uuid.uuid5(uuid.NAMESPACE_URL, f"{args.id}/{chapter_id}/{number}").hex[:16]
        blocks.append(f"<!-- p:{block_id} -->\n{chunk}")
    path.write_text("\n\n".join(blocks) + "\n")
    chapters.append({"id": chapter_id, "title": item["title"], "file": path.name})

def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")

write_json(destination / "book.json", {"chapters": chapters})
catalog = root / "catalog.local.json"
books = json.loads(catalog.read_text()) if catalog.exists() else []
books = [book_entry for book_entry in books if book_entry["id"] != args.id]
books.append({"id": args.id, "title": book["title"], "author": book["author"]})
write_json(catalog, books)
