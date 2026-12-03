# WarEmptyState

Use `<war-empty-state>` to explain an empty view and give users a next step. Set
`title` and `description` to localized copy or choose a preset with `type`.
The heading, description, query and date are in a polite status region.
Actions and error details use native controls and stay outside the status region.

## A01 · Content and message types (#2590)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| EMPT-A01-F01 | `title`, `description` | Override preset text. Empty fields use the preset, where available. |
| EMPT-A01-F02 | `image` slot, `size` | Supply your own illustration. Give decorative images empty alt text and informative images descriptive alt text. |
| EMPT-A01-F03 | `illustration` | Select `no-data`, `no-results` or `offline` for decorative art. |
| EMPT-A01-F04 | `icon`, `size` | Select an illustration name, `check` or `error` for a compact icon. Slotted content has priority, followed by the icon and then the illustration. |
| EMPT-A01-F05 | `actions` slot, `war-action` | Supply buttons and links to replace the default actions. Enabled slotted controls emit an action with `action: 'custom'`. |
| EMPT-A01-F06 | `type="first-use"`, `loading` | Show a welcome and emit `create` on activation. Loading replaces the message and actions. |
| EMPT-A01-F07 | `type="no-results"`, `query` | Echo queries as isolated plain text and emit `clear-filters`. |
| EMPT-A01-F08 | `type="completed"`, `tone` | Show a completion message with no animation. |
| EMPT-A01-F09 | `type="error"`, `details`, `help-url` | Emit `retry`, disclose details on demand and accept HTTP(S) help links. |
| EMPT-A01-F10 | `type="forbidden"` | Show a generic access message and emit `request-access`. |
| EMPT-A01-F11 | `type="offline"`, `online` | Use browser connection events or supply a Boolean property. Emit `retry` when a visible, connected offline state transitions back online. |
| EMPT-A01-F12 | `type="coming-soon"`, `date`, `lang` | Format ISO dates in the selected locale and emit `subscribe`. Date-only values keep their calendar day. |

The visual properties use the shared `tone`, `appearance`, `size` and `shape`
vocabulary. Unknown values fall back to the default display. Listen to the
bubbling, composed `war-action` event for the action name and source
(`user` or `connection`). Application code performs the requested action.
