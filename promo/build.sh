#!/bin/sh
# Builds the three school PDFs into site/promo/. Needs chromium and qrencode.
set -eu
cd "$(dirname "$0")"
mkdir -p ../site/promo
qrencode -t SVG -m 1 -l M -o img/qr.svg https://allensteincomputing.eu/gra/
profile=$(mktemp -d)
trap 'rm -rf "$profile"' EXIT
for pair in poster:plakat-a3 leaflet:ulotka-a5 slides:prezentacja; do
  chromium --headless=new --disable-gpu --user-data-dir="$profile" --no-pdf-header-footer \
    --print-to-pdf="$(pwd)/../site/promo/${pair#*:}.pdf" "file://$(pwd)/${pair%:*}.html" 2>/dev/null
done
ls -l ../site/promo/*.pdf
