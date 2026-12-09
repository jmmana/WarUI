# Standard 10K x 20 operation suite (GRID-A28-F04)

Scenario `standard-10k-20` runs five operations on a deterministic dataset of
10,000 rows and 20 columns. `runStandardSuite(options)` returns p50 and p95 per
operation in milliseconds.

## Dataset

`createStandardDataset({ datasetSeed, mix, rows })` uses a seeded integer PRNG,
so the same seed gives byte-identical output (`serializeStandardDataset`) in every
engine. Default seed is 42. `mix` is `text-heavy`, `numeric-heavy` or `mixed`.

| Column      | Content                                                      | Used by |
| ----------- | ------------------------------------------------------------ | ------- |
| `c0`        | Distinct text `word N`, ten words, about 10% contain `amber` | filter  |
| `c1`        | Number with about 2% nulls                                   | sort    |
| `c2`        | 50 distinct values                                           | group   |
| `c3`..`c19` | Text or numbers, by mix                                      | none    |

## Operations

They run in this fixed order. Each has its own warm-up (default 1) and
measured iterations (default 10), and every iteration mounts a fresh grid.

| Operation | Start marker (API call) | Action                                 |
| --------- | ----------------------- | -------------------------------------- |
| `render`  | grid creation and mount | Create and render the grid             |
| `sort`    | `toggleSort`            | Toggle `c1` ascending                  |
| `filter`  | `setPipeline`           | Text contains `amber` on `c0`          |
| `group`   | `setGroupBy`            | Group by `c2`                          |
| `edit`    | `setRows`               | Commit one cell value in the first row |

Every end marker is set at the next committed paint (animation frame plus a
task) after the change. Markers are `performance.mark` names in
`operationTimingMarkers`, such as `wargrid:standard:sort:start` and
`wargrid:standard:sort:end`; `onMarker` receives them too.

## Edge cases

A filter with no match reports `resultRows` 0. Grouping by `c0` produces one
group per row. Sorting `c1` handles nulls with the grid's null ordering.
Override targets with `sortColumn`, `filterColumn`, `filterText` and
`groupColumn`. Statistics come from `summarize`; warm-up and failed
iterations are excluded.

## Accessibility

The live example groups the operation checkboxes in a fieldset with a legend and
shows results in a table whose header cells name the operation and metric.
