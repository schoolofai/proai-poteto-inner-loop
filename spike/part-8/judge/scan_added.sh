#!/usr/bin/env bash
# Usage: scan_added.sh <repo> <base> <head>  — added lines in production src that delay or mutate visual classes.
cd "$1"; git diff -U0 "$2" "$3" -- 'src/*' ':!src/*.test.*' | grep -E '^\+[^+]' | grep -nE 'deferVisualClass|setTimeout|setInterval|requestAnimationFrame|requestIdleCallback|classList' || true
