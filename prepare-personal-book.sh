#!/bin/sh
# Run inside the extracted VPS kit. An optional first argument selects a local PDF.
set -eu
kit=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
test -f "$kit/dist/index.html" || { echo 'Run this script from the extracted VPS kit.' >&2; exit 1; }
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
pdf=${1:-"$temp/desire.pdf"}
if [ "$#" -eq 0 ]; then
  curl -fL --retry 2 https://www.biplan.info/files/Conflict_of_the_Ages_Rus/3.The_Desire_of_Ages.pdf -o "$pdf"
fi
python3 -m venv "$temp/venv"
"$temp/venv/bin/pip" install --disable-pip-version-check 'PyMuPDF==1.26.6'
"$temp/venv/bin/python" "$kit/scripts/extract_desire.py" "$pdf" "$temp/chapters"
python3 "$kit/scripts/import_book.py" "$temp/chapters" --library "$kit/dist/books" --id desire-of-ages
echo 'Готово: Желание веков — 87 глав в dist/books/desire-of-ages.'
