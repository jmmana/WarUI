# WarEmptyState

Use `<war-empty-state>` to explain an empty view and give users a next step. Set
`title` and `description` to localized copy or choose a preset with `type`.
The message and actions are in a named region. The component reports updates through a separate polite live region. Actions and error details use native controls.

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

## A02 · Layout and sizing (#2591)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| EMPT-A02-F01 | `variant="page"` | Center the message in a viewport-relative area. |
| EMPT-A02-F02 | `variant="inline"` | Use compact spacing in an inline card or panel. |
| EMPT-A02-F03 | `for="table"` | Use compact spacing inside a native table cell. The application owns the row, cell and column span. |
| EMPT-A02-F04 | `layout="horizontal"` | Position art at inline-start, respecting inherited direction. |
| EMPT-A02-F05 | `size` | Scale art, typography and padding. |
| EMPT-A02-F06 | `align` | Choose logical `start`, `center` or `end` alignment. |
| EMPT-A02-F07 | `appearance`, `tone` | Choose plain (omit appearance), dashed (`outlined`), tinted (`soft`) or solid (`filled`). |
| EMPT-A02-F08 | `max-width` | Override the text width with a value between 12 and 100 characters. |
| EMPT-A02-F09 | `sticky`, `sticky-offset` | Stick within the containing scroller with an optional block-start offset in pixels. |
| EMPT-A02-F10 | `responsive` | Use the component width to adapt horizontal layout and stack actions. |
| EMPT-A02-F11 | `loading`, `delay` | Suppress empty copy immediately. Show a decorative skeleton after the delay in milliseconds. |
| EMPT-A02-F12 | `transition`, `filled` | Show populated default-slot content when filled. Opt into a fade with reduced-motion support. |

## A03 · Actions and guidance (#2592)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| EMPT-A03-F01 | `canCreate`, `createDenied`, `createReason` | The host supplies permission and an optional explanation. |
| EMPT-A03-F02 | `importEnabled` | Offer keyboard-accessible file selection, dropping and sample data. Selected files are passed to the host. |
| EMPT-A03-F03 | `filterCount`, `clearFilters()` | Display the current filter count and request selection reset. |
| EMPT-A03-F04 | `suggestions` | Present host-supplied alternatives and emit the selected value. |
| EMPT-A03-F05 | `steps` | Identify completed and outstanding steps in a list. |
| EMPT-A03-F06 | `helpLinks` | Show safe help destinations and mark external links. |
| EMPT-A03-F07 | `media` | Insert native video controls only when the tutorial is opened. |
| EMPT-A03-F08 | `support`, `actionContext` | Raise a support action for the host to handle with its context. |
| EMPT-A03-F09 | `dismissible`, `persistKey`, `resetDismissal()` | Dismiss locally with optional browser storage. |
| EMPT-A03-F10 | `retryIn` | Emit one automatic retry after a millisecond delay, unless the user retries first. |
| EMPT-A03-F11 | `undo` | Offer an undo action for a millisecond window. The host performs the reversal. |
| EMPT-A03-F12 | `war-action`, `actionContext` | Update local action state first, then emit typed action, source and optional context. |

## A04 · Data binding and integration (#2593)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| EMPT-A04-F01 | `items`, `autoShow` | Show empty copy for an empty array and suppress it when data arrives. |
| EMPT-A04-F02 | `for`, `war-empty-state-data` | Bind to the ID of a grid, list, chart or adapter in the same DOM tree. That host supplies the current binding via a custom event with `{ items?, state?, filtered? }`. |
| EMPT-A04-F03 | `state` | Loading overrides the view. Explicit state overrides host state, then collection length and filter status apply. |
| EMPT-A04-F04 | `filtered` | Use the no-results preset when a filter is active and nothing is shown. |
| EMPT-A04-F05 | `audience`, `audiencePresets` | The host chooses the audience. The component only uses matching own keys. |
| EMPT-A04-F06 | `context` | Select copy keyed by the current route, page or context. |
| EMPT-A04-F07 | `registerPreset(key, preset)` | Store a component-local preset and replace it by key. Explicit properties override the preset. |
| EMPT-A04-F08 | `image`, `title`, `body`, `actions` slots | Override regions independently. Unassigned slots retain defaults. |
| EMPT-A04-F09 | `persistKey`, `resetDismissal()` | Restore a dismissed tip and remove the matching stored dismissal. |
| EMPT-A04-F10 | `printMode` | Choose full output, message without actions, or hide the view in print. |
| EMPT-A04-F11 | `show()`, `hide()`, `war-show`, `war-hide` | Request view visibility and receive an event after the view changes. |
| EMPT-A04-F12 | `war-interaction` | Report action name and source as plain local event data after `war-action`. |

## A05 · Accessibility (#2594)

| Feature | Public surface | Behaviour |
| --- | --- | --- |
| EMPT-A05-F01 | `aria-label`, `aria-labelledby`, `aria-describedby` | Name the region from referenced text, an explicit label or the rendered heading, in that order. Reference IDs resolve in the host’s DOM tree, including hidden label elements. A missing name logs a development warning and falls back to “Empty state”. Referenced descriptions supplement the generated text. |
| EMPT-A05-F02 | `keymap`, native `keydown` | Tab and Shift+Tab follow document order. Enter activates links, buttons and disclosures. Space activates buttons and disclosures. Escape closes an open tooltip. Modified shortcuts and composition events follow the browser’s behavior. |
| EMPT-A05-F03 | `focus(options?)`, `:focus-visible` | Focus the named region programmatically. A removed or disabled action falls back to the region, while the tutorial trigger transfers focus to the video. When the region closes, focus can return to the previous external control. |
| EMPT-A05-F04 | `announce(message)`, `announceLevel`, `war-announce` | Use `announce-level="off"`, `"brief"` (default) or `"detailed"`. Brief announces the first category of change and detailed includes all categories. A 120 ms quiet period coalesces rapid updates. The event carries the text committed to the single polite region. |
| EMPT-A05-F05 | `textAlternative`, `describe()` | Read the rendered message, informative art and action names as text. Set `text-alternative` to `hidden` (default) for a linked description only, `assistive` for visually hidden text, or `visible` for inline text. Decorative art uses empty alt text. |
| EMPT-A05-F06 | `suggestions`, `steps`, `role`, `aria-posinset`, `aria-setsize` | Expose nonempty suggestions and checklist entries in labeled lists with position and size. Suggestion activation sets a current marker. Checklist items include completion in their text. |
| EMPT-A05-F07 | `keyboardAlternatives`, `importEnabled` | Use the labeled native file chooser or sample button in place of dropping files. The chooser has linked keyboard instructions and successful selection is announced. |
| EMPT-A05-F08 | `tooltip`, `showOnFocus` | Supply plain text for More information. The tooltip opens on hover or focus, persists when hovered and closes on Escape. The trigger allows explicit activation. Set `show-on-focus="false"` to disable automatic opening on focus. |
| EMPT-A05-F09 | `forced-colors`, `--war-*` | Forced-colours mode uses system colours for outlines, borders and artwork. Current suggestions use a text selection marker and checklist status has a text prefix. |
| EMPT-A05-F10 | `motion`, `transition` | With transitions enabled, `motion="auto"` follows the system preference, `"reduce"` suppresses the fade, and `"full"` enables it explicitly. |
| EMPT-A05-F11 | `touchTargets`, `size` | Built-in and directly slotted controls get 44 CSS pixel targets by default, subject to the available inline width. `touch-targets="false"` opts out. Horizontal layouts reflow in narrow containers. Give controls inside custom slot wrappers equivalent target size and spacing. |
| EMPT-A05-F12 | `describeChanges()`, `changeSummary`, `announce()` | Read the latest concise summary on demand, including when automatic speech is muted. The host can pass the summary to `announce()` to speak it at the configured announcement level. |

## A06 · Design tokens, themes and visual customization (#2595)

The `warEmptyStateTokens` export lists local overrides for background, color,
border, spacing, radius, elevation, illustration and typography. Set them
with CSS custom properties on the element or an ancestor. Load the shared
WarUI token stylesheet for light, dark, automatic and high-contrast themes.
Set `theme` per component or inherit page styles, including spacing from
`data-war-density`. Use `density`, `size` and `font-scale` separately.

Style the stable `illustration`, `title`, `description` and `action` shadow
parts, and use `data-state` for data and visibility states. CSS `:hover` and
`:focus-within` express pointer and keyboard focus states. Named palettes use
the shared colour tokens for art and action accents. Override the accent
variables to provide a custom palette. The `empty` and `tooltip` slots
support additional presentation while the default copy stays available.

Deferred capabilities are the shared brand generator (EMPT-A06-F07),
the cross-portal ThemeProvider contract (EMPT-A06-F11) and strict-CSP
token export/nonce policy (EMPT-A06-F12).

## A07 · RTL and internationalization (#2596)

Set `dir` and `lang` on the page or element, or use `locale` to override
formatting and built-in messages. English and Spanish catalogs are built in;
supply a partial `messages` object or call `setMessages()` for overrides.
Catalog strings support `{count}` and other named substitutions. Plural and
select templates use typed arguments, variants and an `other` fallback.
The component emits `war-localechange` after a runtime switch.

Use `numberFormat`, `numbering-system`, `currency`, `unit` and `metric`
for locale-sensitive numerical labels. `unit-system` identifies the host
display preference. Values stay in the submitted unit. Date formatting
supports `dateFormat`, `calendar`, `time-zone` and `relative-date`.
Date-only values keep their local calendar day.

Queries, metrics and suggestions are isolated by default. Use
`abbreviate` for grapheme-safe middle truncation and `collator` for
locale-aware suggestion order. `pseudo-locale` expands and mirrors built-in
copy for layout testing. For vertical and complex scripts use `writing-mode`
and `line-height`.
