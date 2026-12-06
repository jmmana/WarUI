# Security hardening preset and self-check (GRID-A29-F22)

`strictGridSecurityPreset` is one deep-frozen plain object that turns on every hardened default. `runSecurityCheck(config, { preset })` reports the options that weaken security. Both live in `security-preset.ts` as separate named exports. The module is pure: no top-level side effects, no network and no globals, and `package.json` declares `"sideEffects": false`, so a bundle that imports only the preset does not include the checker.

```ts
import {
  applyGridSecurityPreset,
  runSecurityCheck,
} from '@warlockcode/warui-core';

const { options, overrides } = applyGridSecurityPreset('strict', {
  formulaGuard: 'off',
});
// options.formulaGuard === 'off' (the user wins); overrides === ['formulaGuard']
const { findings } = runSecurityCheck(
  { formulaGuard: 'off' },
  { preset: 'strict' },
);
```

## Strict preset values

| Option                                                                            | `default` (library default) | `strict`          |
| --------------------------------------------------------------------------------- | --------------------------- | ----------------- |
| `renderMode` (columns)                                                            | `'text'`                    | `'text'`          |
| `formulaGuard` (exports)                                                          | `'prefix'`                  | `'prefix'`        |
| `clipboard.formulaGuard`                                                          | `'prefix'`                  | `'prefix'`        |
| `clipboard.pasteFormat`                                                           | `'text'`                    | `'text'`          |
| `imagePolicy.allowDataUris`                                                       | `false`                     | `false`           |
| `imagePolicy.blockRemoteUntilConsent`                                             | `false`                     | `true`            |
| `filter.mode`                                                                     | `'contains'`                | `'contains'`      |
| `filter.regex.maxLength` / `timeBudgetMs`                                         | 200 / 50                    | 100 / 50          |
| `persistence.enabled`                                                             | opt in                      | `false`           |
| `persistence.include.*` (columns, sort, filterStructure, filterValues, selection) | per option                  | all `false`       |
| `persistence.excludeFilterValues`                                                 | `true`                      | `true`            |
| `expressionEngine.maxLength` / `maxDepth` / `maxSteps`                            | 1000 / 32 / 10000           | 1000 / 32 / 10000 |
| `exportOptions.includeSensitive`                                                  | `false`                     | `false`           |
| `errorOptions.debugMode`                                                          | `false`                     | `false`           |
| `securityEvents.redactValues`                                                     | `true`                      | `true`            |

The `default` preset forces nothing (`defaultGridSecurityPreset` only names itself); each module keeps its own default. `strict` pins the values above so a later library default change cannot loosen them.

## Overrides

Explicit options always win. `applyGridSecurityPreset` returns `overrides`: the sorted option paths whose value differs from the preset. Under `strict`, `runSecurityCheck` emits one `weakened` finding per override. An override that matches a rule uses that rule's `WG-SEC-1nn` ID. Any other override uses `WG-SEC-199` (informational), which does not judge whether the override is looser or stricter.

## Finding IDs

IDs are permanent. Risk findings are `WG-SEC-0nn`; the same rule under `strict` is `WG-SEC-1nn` (nn + 100). Findings are sorted by severity (high, warning, info), then ID, then option path, so the same input always gives the same list.

| ID         | Severity | Option                                                | Trigger                                                             |
| ---------- | -------- | ----------------------------------------------------- | ------------------------------------------------------------------- |
| WG-SEC-001 | high     | `renderMode`, `columns[i].renderMode`                 | `'html'` without a sanitizer                                        |
| WG-SEC-002 | info     | `sanitizer`, `columns[i].sanitizer`                   | custom sanitizer of unknown quality                                 |
| WG-SEC-003 | high     | `formulaGuard`                                        | `'off'`                                                             |
| WG-SEC-004 | high     | `clipboard.formulaGuard`                              | `'off'`                                                             |
| WG-SEC-005 | warning  | `formulaGuard`                                        | `'typed-text'`                                                      |
| WG-SEC-006 | high     | `filter.regex.maxLength`, `filter.regex.timeBudgetMs` | regex mode with a missing limit                                     |
| WG-SEC-007 | warning  | same                                                  | maxLength above 200 or budget above 500 ms                          |
| WG-SEC-008 | high     | `persistence.include.filterValues`                    | `true` while persistence is not disabled                            |
| WG-SEC-009 | info     | `persistence.ttlMs`                                   | persistence enabled without a TTL                                   |
| WG-SEC-010 | high     | `exportOptions.includeSensitive`                      | `true`                                                              |
| WG-SEC-011 | warning  | `errorOptions.debugMode`                              | `true`                                                              |
| WG-SEC-012 | warning  | `securityEvents.redactValues`                         | `false`                                                             |
| WG-SEC-013 | warning  | `imagePolicy.allowDataUris`                           | `true`                                                              |
| WG-SEC-014 | info     | `clipboard.pasteFormat`                               | `'html-sanitized'`                                                  |
| WG-SEC-015 | warning  | `expressionEngine.maxDepth/maxLength/maxSteps`        | above the hard defaults                                             |
| WG-SEC-016 | warning  | `columns[i].revealMode`                               | sensitive column with `'none'` while exports include sensitive data |
| WG-SEC-199 | info     | any preset path                                       | other override of the strict preset                                 |

Each finding has `id`, `severity`, `kind` (`risk` or `weakened`), `option`, `message` and `docs` (a link to `#wg-sec-nnn` on the example page). `gridSecurityRuleCatalog` lists the rules for tooling.

## Edge cases

A custom sanitizer is reported as informational (WG-SEC-002): WarGrid cannot judge its quality. The preset is read on every call, so re-running with another preset reflects the change.

## Limits

The check inspects the configuration object you pass. It does not detect options set elsewhere, cannot prove a sanitizer or regex is safe, and sensitive-column and expression options are treated as plain values.

## Accessibility

Render findings as a labelled list (`<ul aria-label="Security findings">`) with the severity as text, and announce the count in an `aria-live` status region.
