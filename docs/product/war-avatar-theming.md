# WarAvatar themes and tokens

WarAvatar consumes the shared WarUI design tokens and exposes a small set of component tokens for local overrides. It does not write styles to the document root.

## Theme and density

The `theme` property accepts `auto`, `light`, `dark`, and `high-contrast`. `auto` follows `prefers-color-scheme` and inherits the nearest ancestor carrying `data-war-theme`. High contrast strengthens the avatar boundary and focus indicator; forced-colors remains controlled by the user's operating system.

The `density` property accepts `compact`, `comfortable`, and `spacious`. An omitted density inherits the nearest `data-war-density` value. Density changes spacing only; `size` continues to set the avatar dimensions independently. `fontScale` accepts `sm`, `md`, or `lg`.

## CSS tokens and parts

The component uses `--war-avatar-size`, `--war-avatar-background`, `--war-avatar-foreground`, `--war-avatar-stroke`, `--war-avatar-ring-width`, `--war-avatar-gap`, `--war-avatar-pad`, `--war-avatar-font-family`, `--war-avatar-font-size`, `--war-avatar-font-weight`, and `--war-avatar-numeric`. Set these on a containing theme scope or on the avatar itself. Defaults refer to shared WarUI tokens so that application themes continue to cascade.

The stable shadow parts are `frame`, `base`, `image`, `placeholder`, `initials`, `icon`, `check`, `ring`, `status`, `badge`, `overlay`, `mark`, `team`, `tile`, `text`, `label`, `subtitle`, `tooltip`, and `description`. For example:

```css
war-avatar::part(frame) {
  outline: 2px solid teal;
}
```

Interaction flags are reflected as a space-separated `data-state` attribute and, where ElementInternals `CustomStateSet` is available, as custom states such as `:state(selected)`. The attribute remains available in browsers without custom states.

## Brand themes and CSP

`createAvatarTheme()` returns validated CSS tokens and a contrast report for a brand color. Contrast is calculated for parseable `rgb()` color values; an unsupported CSS color expression is reported as not measurable instead of being treated as passing. Applications can inspect `failing` before applying a brand theme.

`exportTokens()` serializes a token map as CSS. `applyTokens(root, tokens, { nonce })` installs a nonce-bearing style element and returns a cleanup function. Without a nonce, a constructed stylesheet is used when the root supports adopted stylesheets, with a style element fallback otherwise.

## Slots

The `tooltip` slot supplies custom tooltip content and `empty` replaces the default empty fallback. These slots do not replace the accessible name; provide `accessible-label`, `alt`, or `name` as appropriate.
