# @warlockcode/warui-themes

Import `@warlockcode/warui-themes/tokens.css` once for the default scales,
theme selection and density values. The default theme follows the system's
light or dark preference. Set `data-war-theme` on the document or a subtree
to `light`, `dark` or `high-contrast` to override it. Set `data-war-density`
to `compact`, `normal` or `comfortable` (default: `normal`).

Components follow a switch made while the page runs: `data-war-theme` or
`data-theme` changed on the component or on any element around it, shadow hosts
included.

Token groups include paired semantic colors (`color-primary` and
`color-on-primary`), typography (`font-*` and `line-height-*`), spacing
(`space-*`), radius, border and focus widths, elevation, motion durations
and easings, z-index layers (`z-*`), and logical control sizes and padding.
The source of truth is the exported `themes`, `scales` and `densities` maps.
Use `cssVar('color-primary')` for a type-checked CSS variable reference.

For custom styling, override a property such as `--war-color-primary` and
its paired foreground in the consuming stylesheet after importing tokens.
Standalone `themes/light.css`, `themes/dark.css` and
`themes/high-contrast.css` expose only the attribute-scoped palette rules.
Reduced-motion preferences set duration tokens to zero.

## Surface levels and series colours

Every theme defines `--war-color-surface-canvas` (page background),
`-sunken` (wells), `-raised` (cards) and `-overlay` (dialogs and menus), and
`--war-color-series-1` to `--war-color-series-8` for data series.

## Bridge for apps that are dark by default

For an app whose default is dark and whose light theme is
`data-theme="light"`, import the bridge after the tokens. No script and no
`data-war-theme` are needed:

```css
@import '@warlockcode/warui-themes/tokens.css';
@import '@warlockcode/warui-themes/bridge.css';
```

`data-theme` works on `<html>` and on any subtree, the system's light or dark
preference no longer applies, and the bar, line and pie charts take their
series colours from the series tokens. To use your own palette, override the
tokens on `:root` (dark) and on `:root[data-theme='light']`.

