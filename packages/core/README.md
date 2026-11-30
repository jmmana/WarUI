# @warlockcode/warui-core

Framework-independent TypeScript core for WarUI. This scaffold exports the package version.

## Two-dimensional virtualization

Create a virtualizer with `createVirtualizer(rowOptions, columnOptions)`.
Each axis accepts the item count, estimated size, overscan in pixels and
optional counts of pinned items at both ends. `visibleRange` returns three
half-open ranges per axis so consumers can render pinned and scrollable
items in separate layers.

Size the browser scroll surface with `scrollSize(viewportSize)`. Convert its
scroll offset with `toLogical` before positioning items in logical space.
The physical scroll surface is capped at 16,000,000 pixels by default.
Keep pinned items outside the scrolling layer and account for their measured
size when positioning the scrollable range.

Call `measure(index, size, scroll, viewportSize)` as sizes become known and
apply its returned scroll offset to preserve the current item anchor. Use
`scrollToIndex` with start, center, end or nearest alignment. Fixed sizes
require no per-item allocation. The first correction allocates two numeric
arrays and subsequent size corrections take logarithmic time.

From the repository root, run `pnpm exec vitest bench --run --config packages/core/bench/vitest.config.ts`
to measure viewport queries locally.

## Localization

`resolveLocale` chooses the first valid language from the element, document and
navigator. `resolveDirection` honors explicit direction and otherwise uses the
locale script. The number, currency, percentage, date, time and relative-time
helpers share cached Intl formatters.

Create a `Messages` instance and call `load(locale)` to load the appropriate
catalog. English is bundled and Spanish loads on demand. Pass additional
language loaders and enable development messages with the constructor.
Messages can be strings with `{argument}` placeholders or nested plural and
select objects. Plurals support exact values, Intl plural categories, `other`
and a localized `#` substitution.
