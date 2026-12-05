"""Extract chapters from the Russian Biplan edition of The Desire of Ages."""
import argparse
import json
import re
from pathlib import Path

import pymupdf

parser = argparse.ArgumentParser()
parser.add_argument("pdf", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
pdf = pymupdf.open(args.pdf)
toc = [(title, page - 1) for _, title, page in pdf.get_toc() if re.match(r"Глава \d+\.", title)]
if len(toc) != 87:
    parser.error("Expected the edition with 87 embedded chapter bookmarks.")
args.output.mkdir(parents=True, exist_ok=True)
chapters = []
for i, (title, start) in enumerate(toc):
    end = toc[i + 1][1] if i + 1 < len(toc) else len(pdf)
    paragraphs = []
    for page_number in range(start, end):
        for block in pdf[page_number].get_text("dict")["blocks"]:
            for line in block.get("lines", []):
                x, y, _, _ = line["bbox"]
                spans = line["spans"]
                # Some marginal page references share a line with the final body span.
                text = "".join(
                    s["text"] for s in spans
                    if not (s["bbox"][0] >= 456 and re.fullmatch(r"\s*\[\d+\]\s*", s["text"]))
                ).strip()
                if not text or y < 64 or (text.isdigit() and y > 730):
                    continue
                if page_number == start and all("Bold" in s["font"] for s in spans):
                    continue
                if (x < 66 or x > 460) and re.fullmatch(r"(\[\d+\]\s*)+", text):
                    continue
                if x > 87 or not paragraphs:
                    paragraphs.append(text)
                elif paragraphs[-1].endswith("-") and text[0].islower():
                    paragraphs[-1] = paragraphs[-1][:-1] + text
                else:
                    paragraphs[-1] += " " + text
    filename = f"{i+1:02}.md"
    (args.output / filename).write_text(f"# {title}\n\n" + "\n\n".join(paragraphs) + "\n")
    chapters.append({"title": title, "file": filename})
(args.output / "book.json").write_text(json.dumps(
    {"title": "Желание веков", "author": "Елена Уайт", "chapters": chapters},
    ensure_ascii=False, indent=2) + "\n")
