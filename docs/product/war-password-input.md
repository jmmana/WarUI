# WarPasswordInput

Use `<war-password-input>` for password entry. The native input starts masked and supports paste, keyboard selection and password-manager hints. Use `label` to specify the field's accessible name and set `autocomplete="new-password"` on registration and password reset screens.

## A01 · Masking and visibility (#2646)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| PASS-A01-F01 | `value`, `type`, `autocomplete`, `war-input` | Native password entry. Read the updated value from the host when needed. |
| PASS-A01-F02 | `revealable`, `visible`, `war-visibility-change` | Toggle visibility and return focus to the input. The event carries only the visibility state. |
| PASS-A01-F03 | `reveal-mode="hold"` | Reveal with a held pointer, Space or Enter. Release, cancel or leave to mask. |
| PASS-A01-F04 | `auto-hide` | Set a reveal timeout in milliseconds. Zero disables the timer. Blur always masks. |
| PASS-A01-F05 | `show-last-char` | Set a touch preview timeout in milliseconds. Zero disables the preview. The preview applies to single appended characters. |
| PASS-A01-F06 | `mask-char` | Use one non-whitespace glyph. An invalid glyph falls back to native masking. |
| PASS-A01-F07 | `toggle` slot, `show-label`, `hide-label` | Supply decorative toggle content and customize the names for both actions. |
| PASS-A01-F08 | `reveal-on-focus`, `reveal-shortcut` | Opt in to focus reveal or set a key to use with Alt while the field is focused. Escape masks the value. |
| PASS-A01-F09 | `allow-copy` | Masked copy, cut and drag are blocked by default. Allowing them delegates to browser behavior. |
| PASS-A01-F10 | `clearable` | Offer a clear action for a nonempty editable field. Activating it masks the field and returns focus. |
| PASS-A01-F11 | `caps-lock-warning` | Announce Caps Lock when reported by a key event. Escape dismisses the warning. |
| PASS-A01-F12 | `disabled`, `readonly`, `reason` | Suppress editing and reveal. Describe the reason when relevant. Disabled fields leave the tab order. |

Visibility changes never include the password in event detail. The `value` JavaScript property remains available to the application. Use sample values for documentation and avoid logging passwords.
