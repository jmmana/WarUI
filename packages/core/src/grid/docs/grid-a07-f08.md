## Enum column type (GRID-A07-F08)

`createEnumColumn({ type: 'enum', options, enumDisplay, sortByOptionOrder,
unknownValue })` maps stored codes to labels. `options` is an array of
`{ value, label, color?, icon? }` or a `Record<value, label>`. Codes compare as
strings, so `1` and `'1'` are the same code. A duplicate value keeps the first
option and calls `onWarning`.

`enumDisplay` is `text`, `badge` (default) or `dot`. Colors are tokens from
`enumColorTokens` (`neutral`, `info`, `success`, `warning`, `danger`,
`accent`). Every foreground and background pair meets WCAG AA (4.5:1), which a
unit test checks with `contrastRatio`. The label text is always present: dot
mode adds visually hidden label text and the dot is `aria-hidden`.

Unknown codes never throw. `unknownValue` is `'raw'` (default, shows the code),
`'blank'` or a function. Unknown cells carry `data-unknown` and a dashed style, and
read as `CODE (unknown)` to assistive technology. Null, undefined and `''` are
empty, not unknown. Arrays render one item per code.

`sortByOptionOrder` makes `compare`, `sort` and `getSortKey` follow the declared
order. Unknown and empty values sort last in both directions. Without it the
labels sort alphabetically with `Intl.Collator`. `getChoices()` feeds filter and
editor lists. `setOptions`, `setDisplay` and `setSortByOptionOrder` update the
column at runtime. `renderCell(element, value)` writes with `textContent` only.
