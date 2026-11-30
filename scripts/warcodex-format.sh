#!/bin/sh
# WarCodex format_command: formats only the files the task changed. Never fails the attempt.
set -u
[ -f package.json ] || exit 0
[ -n "${WARCODEX_CHANGED_FILES:-}" ] && [ -f "$WARCODEX_CHANGED_FILES" ] || exit 0
files=$(grep -E '\.(ts|tsx|js|mjs|cjs|json|md|css|html|astro|vue|ya?ml)$' "$WARCODEX_CHANGED_FILES" | grep -v 'pnpm-lock.yaml' || true)
[ -n "$files" ] || exit 0
if command -v pnpm >/dev/null 2>&1; then P=pnpm; else P="corepack pnpm"; fi
# shellcheck disable=SC2086
$P exec prettier --write --ignore-unknown $files || true
