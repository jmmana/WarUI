#!/usr/bin/env bash
# Run from an authenticated GitHub CLI session with repository write permissions.
set -euo pipefail
repo=jmmana/warui
titles=("M0 - Project Foundation" "M1 - Product Definition" "M2 - Architecture Approved" "M3 - Engineering Ready" "M4 - Core Foundation" "M5 - Initial Components Alpha" "M6 - Component Expansion" "M7 - Cross-Framework Beta" "M8 - Public Release" "M9 - Advanced Capabilities")
for title in "${titles[@]}"; do
  existing=$(gh api --paginate "repos/$repo/milestones?state=all&per_page=100" --jq '.[] | .title' | grep -Fx "$title" || true)
  if [[ -n "$existing" ]]; then echo "Exists: $title"; continue; fi
  if [[ "${1:-}" == "--apply" ]]; then
    gh api --method POST "repos/$repo/milestones" -f title="$title" -f description="WarUI roadmap gate; no committed due date."
  else
    echo "Would create: $title"
  fi
done
