// Purpose rules (data, events, keyboard, popup, icon and theme); see purposes.mjs.
import { key, api, all, any, src, small } from './purposes-matchers.mjs';

export const DATA_EVENTS_KEYBOARD_PURPOSES = [
  // ---------- data ----------
  { id: 'data/format-escaped-html', area: 'data', name: 'formatEscapedHtml',
    label: 'Escapes text for HTML/XML (& < > " \')',
    match: key(/^(escape-html|escape-xml|esc|escape|xml-escape|escape-attribute|escape-html-attr|md-escape|html-escape|xml|escape-attr|escape-text)$/) },
  { id: 'data/format-safe-html', area: 'data', name: 'formatSafeHtml',
    label: 'Sanitises untrusted HTML (drops scripts, handlers and unsafe URLs)',
    match: key(/^(sanitize-html|sanitize|clean-html|safe-html|sanitize-markup)$/) },
  { id: 'data/compute-hash', area: 'data', name: 'computeHash',
    label: 'Small string hash (FNV-1a/djb2 style) for stable ids and colours',
    match: key(/^(hash|hash-string|hash-name|stable-hash|fnv1a|djb2|hash-seed|fnv|string-hash|hash-code)$/) },

  // ---------- events ----------
  { id: 'events/emit-event', area: 'events', name: 'emitEvent',
    label: 'Dispatches a bubbling, composed CustomEvent with a detail object',
    match: all(key(/^(emit|fire|send|dispatch|emit-event|fire-event|dispatch-event|notify|emit-change|fire-change)$/), api(/events:dispatchEvent|events:CustomEvent/)) },

  // ---------- keyboard ----------
  { id: 'keyboard/handle-roving-keydown', area: 'keyboard', name: 'handleRovingKeydown',
    label: 'Arrow/Home/End keyboard navigation that moves the active item (roving focus)',
    match: (fn) => /Arrow(Down|Right)/.test(fn.keys) && /Home|End/.test(fn.keys) && /focus:/.test(fn.apis) },
  { id: 'keyboard/sync-roving-tabindex', area: 'keyboard', name: 'syncRovingTabindex',
    label: 'Keeps one item at tabindex=0 and the rest at -1 (roving tabindex)',
    match: key(/^(rove|roving|roving-target|next-roving-index|apply-roving|update-roving|sync-roving|roving-tabindex|roving-element|rover|sync-tab-stop|tab-stop)$/) },
  { id: 'keyboard/parse-shortcut', area: 'keyboard', name: 'parseShortcut',
    label: 'Parses a shortcut such as `Mod+S` into keys and an aria-keyshortcuts value',
    match: key(/^(parse-shortcut|parse-key|parse-combo|parse-hotkey|parse-key-combo|shortcut-label|format-shortcut)$/) },

  // ---------- popup ----------
  { id: 'popup/compute-popup-position', area: 'popup', name: 'computePopupPosition',
    label: 'Places a floating panel next to its anchor and flips or shifts it to stay in the viewport',
    match: any(
      all(key(/^(position|place-popup|reposition|update-position|position-menu|compute-position|placement|flip|sync-position|position-popup|place-menu|position-panel|anchor|position-tooltip|place-panel|fit-in-viewport|keep-in-viewport)$/), api(/geometry:getBoundingClientRect/)),
      all(api(/geometry:getBoundingClientRect/), api(/geometry:(innerWidth|innerHeight|visualViewport)/), src(/\.style\b[^;]*\b(top|left|inset|translate)|setProperty/))) },

  // ---------- icon ----------
  { id: 'icon/render-spinner', area: 'icon', name: 'renderSpinner',
    label: 'Draws a loading spinner (markup and its parts)',
    match: key(/^(spinner|render-spinner|render-loading|loading-indicator|render-loader|loader|render-busy|busy-indicator)$/) },
  { id: 'icon/render-status-icon', area: 'icon', name: 'renderStatusIcon',
    label: 'Draws the status icon (success check, warning, error, info) for a tone or severity',
    match: any(key(/^(render-icon|status-icon|icon-for|severity-icon|render-status-icon|intent-icon|tone-icon|render-severity-icon|icon-of|default-icon|state-icon|render-state-icon|status-glyph)$/)) },

  // ---------- more theme ----------
  { id: 'theme/resolve-variant', area: 'theme', name: 'resolveVariant',
    label: 'Resolves a visual enum prop (variant, size, tone, intent, severity, shape) to a known value with a fallback',
    match: key(/^(resolved|effective|normalize|normalized|get|resolve|safe|valid|current)-(variant|size|tone|intent|appearance|severity|kind|shape|status)$/) },
  { id: 'theme/resolve-color-token', area: 'theme', name: 'resolveColorToken',
    label: 'Maps a colour name or `token:name` to the theme custom property (var(--war-...)) with a fallback',
    match: all(key(/^(progress-color|resolve-color|color-token|token-color|palette-color|color-var|tone-color|resolve-colors|theme-color|token-var|color)$/), small(120)) },

];
