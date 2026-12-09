# Environment metadata capture (GRID-A28-F02)

`collectEnvironment(options)` records where a benchmark ran. Numbers without
context are meaningless, so every run result carries `runResult.environment`.

```ts
import {
  collectEnvironment,
  exportEnvironmentJson,
} from '@warlockcode/warui-core';

const info = collectEnvironment({ overrides: { cpuModel: 'M2 Pro' } });
console.log(info.fields.browserName, info.warnings);
const text = exportEnvironmentJson(info);
```

`EnvironmentInfo` is `{ schemaVersion: 1, fields, warnings }`. Each field is
`{ value, source }` where `source` is `detected`, `estimated`, `user-entered`
or `unavailable`. An unavailable field has `value: null`.

## Fields

| Field                                        | Source                                                      | Why it matters                         |
| -------------------------------------------- | ----------------------------------------------------------- | -------------------------------------- |
| `browserName`, `browserVersion`, `userAgent` | detected from the user agent                                | Engines differ in layout and JIT speed |
| `os`                                         | detected (`userAgentData`) or estimated from the user agent | Scheduler and font stack               |
| `logicalCores`                               | detected, may be reduced for privacy                        | Parallelism limit                      |
| `deviceMemoryGb`                             | estimated (browsers bucket it)                              | Memory pressure                        |
| `devicePixelRatio`, `viewport`               | detected                                                    | Paint cost                             |
| `pageZoom`                                   | estimated from window sizes                                 | Zoom other than 100% distorts layout   |
| `timerResolutionMs`                          | detected                                                    | Granularity of every duration          |
| `powerSaving`                                | detected (`connection.saveData`)                            | Throttling hint                        |
| `warGridVersion`, `harnessVersion`           | detected                                                    | Compare like with like                 |
| `timestamp`                                  | detected, UTC ISO                                           | When the run happened                  |
| `cpuModel`, `machineLabel`                   | user-entered only                                           | Browsers cannot read them              |

## Timer resolution

`detectTimerResolution(performance)` reads `performance.now()` in a bounded
loop, five times, and keeps the smallest positive step. A step of 0.5 ms or more
adds a warning, because short durations are then imprecise.

## Rules

- Collection never throws. A missing or blocked API gives `unavailable`.
- Browsers may reduce hints such as core count; the value is what the browser
  reports.
- Page zoom other than 100% adds a warning.
- `overrides` replace a detected value and mark it `user-entered`. Blank
  overrides are ignored. `exclude` removes fields from the result.
- Nothing is transmitted. The data leaves the page only when you export or
  submit it yourself.
- `createBenchRunner({ environmentOverrides })` and
  `runner.setEnvironmentOverrides(overrides)` stamp each run when it starts, so
  edits apply to subsequent runs only.

UI should show the fields as a description list and state the source in text,
not by color.
