set -e
cd /private/tmp/fix-eswc
pnpm -r run lint 2>&1 | grep -E " error |problems \([1-9]" || true
pnpm -r run typecheck 2>&1 | grep -E "error TS|Failed" || true
pnpm --filter @warlockcode/warui-core run build >/dev/null 2>&1
pnpm -r run test 2>&1 | grep -E "Tests |FAIL|failed" || true
pnpm -r run build 2>&1 | grep -iE "error|fail" | head || true
pnpm generate >/dev/null 2>&1
git status --short
