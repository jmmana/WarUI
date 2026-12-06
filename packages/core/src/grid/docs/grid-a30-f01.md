## Live example shell (GRID-A30-F01)

`createDocsExample({ exampleConfig, framework, onConfigChange })` holds the
framework-neutral state of the standard docs frame: a running grid, a config
control panel, and Source, API and Expected Behaviour tabs.

The config is `{ rows, columns, theme, density }`. `rows` is 0, 20 or 1000,
`columns` is an integer from 1 to 8, `theme` is `light`, `dark` or
`high-contrast`, and `density` is `compact`, `standard` or `comfortable`.
`normalizeExampleConfig(input)` validates untrusted values, such as those from
a URL, and replaces each invalid one with its default.

`setConfig(patch)` merges and validates, then calls `onConfigChange` once when
something changed. `reset()` restores the defaults. `getSource()` returns code
for the chosen framework (`renderSource`) that reflects the exact options in
use. `getApiRefs()` lists every referenced option with a link, and
`getExpectedBehavior()` describes the result, including the empty-state overlay
for zero rows. `getAnnouncement()` gives text for a polite live region.

The tabs use `role=tablist`, `tab` and `tabpanel` with arrow-key navigation, and
every control has a label.
