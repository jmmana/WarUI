#!/bin/sh
# WarCodex test_command. Runs inside the WarCodex worker: Node 22 + pnpm (corepack), .NET 10 SDK,
# npm and NuGet registries only, NO browsers. Browser (Playwright) tests run only in GitHub CI
# (.github/workflows/ci.yml). Keep this in sync with the CI steps.
set -u

pnpm_cmd() {
  if command -v pnpm >/dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi
}

status=0

if [ -f package.json ]; then
  echo "== node: install, lint, typecheck, unit tests, build"
  if pnpm_cmd install --frozen-lockfile; then
    for step in lint typecheck test build; do
      echo "== pnpm run $step"
      pnpm_cmd run "$step" || { status=1; break; }
    done
  else
    echo "pnpm install --frozen-lockfile failed: commit an up-to-date pnpm-lock.yaml"
    status=1
  fi
fi

if find dotnet -name '*.csproj' 2>/dev/null | grep -q .; then
  echo "== dotnet: build and test"
  (cd dotnet && dotnet build --configuration Release && dotnet test --configuration Release --no-build) || status=1
fi

exit $status
