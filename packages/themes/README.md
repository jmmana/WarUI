# @warlockcode/warui-themes

Import `@warlockcode/warui-themes/tokens.css` once for the default scales,
theme selection and density values. The default theme follows the system's
light or dark preference. Set `data-war-theme` on the document or a subtree
to `light`, `dark` or `high-contrast` to override it. Set `data-war-density`
to `compact`, `normal` or `comfortable` (default: `normal`).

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
