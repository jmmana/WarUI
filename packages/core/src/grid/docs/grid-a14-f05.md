# Number editor (GRID-A14-F05)

`createNumberEditor({ min, max, step, precision, locale, allowNull, clamp })`
is the model of a numeric cell editor. It maps to `editor: 'number'` with
`editorParams`.

- `parse(text)` reads typed text with the group and decimal separators of
  `locale` (default `en-US`), so `1.234,5` is `1234.5` in `de-DE`. Scientific
  notation (`1,5e3`) is accepted. The result is `{ ok: true, value, clamped }`
  with a JavaScript number (or `null`), or `{ ok: false, code, message }`.
- Empty input commits `null` only with `allowNull`; otherwise the code is `empty`.
- A value outside `min` or `max` fails with `min` or `max`, unless `clamp` is
  true, which commits the nearest bound.
- `precision` rounds half away from zero. Negative zero becomes `0`. Values
  beyond `Number.MAX_SAFE_INTEGER` fail with `unsafe`.
- `step(current, 1 | -1, shift)` implements ArrowUp and ArrowDown. Shift
  multiplies the step by 10. Stepping never leaves the range.
- `getAria(value)` returns `role=spinbutton` with `aria-valuemin`,
  `aria-valuemax` and `aria-valuenow`.
- `handleWheel(event)` calls `preventDefault`, so scrolling never changes the
  value. Show errors in an element linked with `aria-describedby`.

Invalid options (`min` above `max`, non-positive `step`, bad `precision` or
`locale`) throw `GridConfigError`.
