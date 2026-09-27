#!/usr/bin/env bash
# Subsets Geist (variable) to Latin + the symbols the UI uses. Halves the two
# preloaded font files (~140KB → ~74KB), which directly shortens LCP on slow networks.
# Requires: pip install fonttools brotli
set -euo pipefail
cd "$(dirname "$0")/.."
UNICODES="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+20B9,U+2122,U+2190-2199,U+21B5,U+2212,U+2215,U+2248,U+2260,U+2264-2265,U+2318,U+2303,U+2325,U+2500-257F,U+2580-259F,U+25A0-25FF,U+2713-2717,U+FEFF,U+FFFD"
pyftsubset node_modules/geist/dist/fonts/geist-sans/Geist-Variable.ttf --unicodes="$UNICODES" --layout-features='*' --flavor=woff2 --output-file=src/app/fonts/Geist-Variable.woff2
pyftsubset node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.ttf --unicodes="$UNICODES" --layout-features='*' --flavor=woff2 --output-file=src/app/fonts/GeistMono-Variable.woff2
ls -la src/app/fonts/*.woff2
