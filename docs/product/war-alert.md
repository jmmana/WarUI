# WarAlert severity and visual variants

WarAlert uses semantic color tokens, icons and announcement timing to identify the importance of a message. Set the text in the default slot. Set the message's severity with `severity` or opt in to a surrounding section's severity with `inherit-severity`.

## Severity and announcements

| Severity  | Color family | Icon        | Default politeness |
| --------- | ------------ | ----------- | ------------------ |
| `info`    | Info         | Information | Polite             |
| `success` | Success      | Check       | Polite             |
| `warning` | Warning      | Triangle    | Assertive          |
| `error`   | Danger       | Cross       | Assertive          |
| `neutral` | Neutral      | Dash        | Polite             |

An unknown severity falls back to `info`. A nonempty explicit severity takes precedence over the nearest `alert-severity` context. Remove the explicit severity to resume inheritance. Context changes and removals update both the visual treatment and announcement.

Set `politeness="polite"`, `politeness="assertive"` or `politeness="off"` to override the default. The message uses `role="status"` when polite and `role="alert"` when assertive. For off, the content has no live-region role. A severity label accompanies the message for screen readers. The close and action controls sit outside the live region.

Register additional severities with `WarAlert.registerSeverity(name, { tone, icon, politeness, label })`. Names use lowercase letters, digits and hyphens, beginning with a letter. The tone is a WarUI semantic color family. The icon is a built-in icon name or text glyph. The optional label supplies the spoken severity name. Registration returns false for invalid definitions or duplicate names, including built-in names. `WarAlert.severityMap` provides a read-only snapshot. An existing alert updates if its requested severity is registered later.

## Appearance

| Feature                                                                             | API                                                         | Behavior                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Icon visibility](https://ui.warlockcode.com/components/alert/ALER-A01-F03/)        | `icon`, `show-icon` / `showIcon`, `icon` slot, `icon-label` | The slot overrides the property, which overrides the severity icon. Named icons include `info`, `check`, `warning`, `error` and `neutral`. Supply an accessible label for an informative icon. Hidden icons retain their space. A failed image in the icon slot falls back to the configured glyph. |
| [Appearance](https://ui.warlockcode.com/components/alert/ALER-A01-F04/)             | `appearance`, `variant`                                     | `soft` uses the severity container colors, `filled` uses its solid colors and `outlined` uses the page surface with a severity border. The explicit appearance wins over the variant alias.                                                                                                         |
| [Density](https://ui.warlockcode.com/components/alert/ALER-A01-F05/)                | `density`                                                   | `compact`, `comfortable` (default), or `spacious` scales the padding, font and icon. Dismiss and slotted actions retain 44px minimum block size.                                                                                                                                                    |
| [Accent](https://ui.warlockcode.com/components/alert/ALER-A01-F06/)                 | `accent`, `accent-position`                                 | A decorative bar matches the severity. Choose logical `start` or `end`, or `top` or `bottom`.                                                                                                                                                                                                       |
| [Elevation](https://ui.warlockcode.com/components/alert/ALER-A01-F07/)              | `elevation`, `shadow`                                       | Level `0` is flat, `1` uses the small shadow, and `2` uses the medium shadow. `shadow="false"` suppresses a preset or custom shadow.                                                                                                                                                                |
| [Monochrome and inverse](https://ui.warlockcode.com/components/alert/ALER-A01-F08/) | `monochrome`, `inverse`                                     | Monochrome desaturates the treatment, including custom icons. Inverse swaps the foreground and background. Both controls can be combined.                                                                                                                                                           |
| [Surface finish](https://ui.warlockcode.com/components/alert/ALER-A01-F11/)         | `surface`, `gradient`                                       | Use `surface="gradient"` for a subtle tint, or `surface="flat"` for a solid fill. With no surface set, the Boolean `gradient` shorthand enables the gradient. Forced colors and increased contrast preferences flatten the gradient.                                                                |

The built-in appearances use the paired foreground and background colors from WarUI themes. Icons and spoken severity remain available when all colors are overridden.

## Status indicator

Enable `status-indicator` to add a dot that updates with the severity. Set `indicator-target` to a selector in the alert's shadow root or owner document, or assign an element to `indicatorTarget`. Alerts sharing a target each own their dot. Supply `indicator-label` if the dot communicates information independently. Otherwise the dot is decorative.

Set `collapsed` when the content should disappear while the indicator stays visible. Set `open="false"`, call `dismiss()` or use the close button on a `dismissible` alert to hide the alert and remove the indicator. A host can cancel `war-dismiss`.

[Issue #1689](https://github.com/jmmana/WarUI/issues/1689) · [Built-in severity](https://ui.warlockcode.com/components/alert/ALER-A01-F01/) · [Registration](https://ui.warlockcode.com/components/alert/ALER-A01-F02/) · [Politeness](https://ui.warlockcode.com/components/alert/ALER-A01-F09/) · [Status indicator](https://ui.warlockcode.com/components/alert/ALER-A01-F10/) · [Context](https://ui.warlockcode.com/components/alert/ALER-A01-F12/)
