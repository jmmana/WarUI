# Line chart fills in forced colours

Translucent fills can disappear in Windows forced colours, so `war-line-chart`
changes them when the `forced-colors` media query matches, or when
`a11y.highContrast` is set. `a11y.forcedColorsFallback` chooses how.

| Value               | Fills                                                             | Band edges              | Legend                          |
| ------------------- | ----------------------------------------------------------------- | ----------------------- | ------------------------------- |
| `pattern` (default) | Each one gets its own pattern in the system text colour, outlined | Outlined in that colour | Shows the pattern of its series |
| `outline`           | Transparent, with a 1px outline in the system text colour         | Outlined in that colour | Keeps its swatch                |
| `none`              | Left as they are                                                  | Left as they are        | Keeps its swatch                |

With `renderer: 'canvas'` the fills stay in SVG and change the same way.

```ts
chart.a11y = { highContrast: true, forcedColorsFallback: 'outline' };
```

## `pattern`

![Two areas told apart by different line patterns](../assets/line-chart/forced-colors-areas.png)

![A range band with a line pattern and outlined edges](../assets/line-chart/forced-colors-range.png)

## `outline`

![Two areas drawn as outlines only](../assets/line-chart/forced-colors-outline.png)
