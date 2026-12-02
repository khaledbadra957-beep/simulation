#!/usr/bin/env bash
# usage: bash labsrc/thumbs.sh <page-stem>   e.g. motion-graphs-lab
# Needs: pip install playwright && playwright install chromium. Optional: CHROME=/path/to/chrome, FONT_ROUTE=offline-fonts module.
cd "$(dirname "$0")/.." && timeout 300 python3 tools/thumbs.py "$1" 2>&1 | tail -1 && timeout 200 python3 tools/og.py "$1" 2>&1 | tail -1
