import { registerMessages } from '../../base/messages.js';
import { en as copyButtonEnglish } from '@warlockcode/warui-core/i18n/messages/copy-button';
import { setCopyButtonLocaleMessages } from './copy-locale-register.js';
import { setMessages } from './copy-locale-formatting.js';
import { keymap } from './copy-tooltip-adornment.js';
import { getCopyButtonHost } from './copy-button-host.js';
import { COPY_BUTTON_PROPERTIES } from './copy-button-properties.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { COPY_BUTTON_FEATURES } from './copy-button-features.js';
import { type WarCopyKeymapEntry, COPY_BUTTON_KEYMAP } from './copy-a11y.js';
import { copyButtonTokens, COPY_PARTS, COPY_STATES } from './copy-theming.js';
import type { CSSResultGroup } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { COPY_BUTTON_CORE_STYLES } from './copy-button-styles-host-sizes.js';
import { COPY_BUTTON_LAYOUT_STYLES } from './copy-button-styles-layout.js';
import { COPY_BUTTON_STATES_STYLES } from './copy-button-styles-states.js';
import {
  type WarCopyReferenceState,
  COPY_BUTTON_REFERENCE_STATES,
} from './copy-reliability.js';
import { defineWarElement } from '../../base/registration.js';
import { CopyRenderBase } from './copy-button-base-render.js';

export type * from './copy-button-public-types.js';

registerMessages('copy-button', 'en', copyButtonEnglish);

/**
 * Button that copies text, element content, input values, HTML, tables,
 * links or images to the clipboard.
 *
 * Source priority: `copy-selection`, `getValue`, `current-url`/`url`,
 * `values`, `for`, `rows` (tsv/csv), `html`, `value`.
 *
 * User gesture: for synchronous sources the clipboard is called in the same
 * task as the click. Asynchronous sources (`getValue`, images, an async
 * `transform`) hand promises to `ClipboardItem` so the gesture is preserved;
 * browsers without `clipboard.write` wait for the promise and may then refuse.
 *
 * Clipboard access: `navigator.clipboard`, or the injected `clipboard`. When
 * the async API is missing or refuses, plain text falls back to
 * `document.execCommand('copy')` through an off-screen textarea unless
 * `no-fallback` is set. HTML degrades to its plain text; images degrade to
 * `value` as text, otherwise report `unsupported`.
 *
 * Events: `war-copy` is cancelable and fires before writing; when it is
 * canceled `war-copy-error` also fires with reason `canceled`. `copy()` on a
 * disabled/loading button resolves `{ ok: false, reason: 'disabled' }` and
 * fires nothing.
 *
 * Security notes: `remove-params` should list secrets (token, session, ...)
 * that must not leave the page. URLs never keep credentials or the hash
 * unless `keep-hash`. HTML is sanitised with an allow-list; `no-sanitize`
 * disables that for trusted content. csv/tsv cells that look like formulas are
 * prefixed with `'` unless `no-formula-guard`.
 *
 * @tag war-copy-button
 * @attr {string} value - Fixed text to copy.
 * @attr {string} for - CSS selector (resolved in the host's root) of the element to read, like `<label for>`. The `for` property also accepts an Element.
 * @attr {string} from - What to read from the element: `auto` (value of fields, otherwise text), `text`, `value`, `html`, `attribute:<name>` or `property:<name>`.
 * @attr {boolean} allow-password - Allow copying password fields (blocked by default).
 * @attr {WarCopyFormat} format - `text | html | tsv | csv | image`.
 * @attr {boolean} no-sanitize - Skip the HTML sanitiser (trusted content only).
 * @attr {boolean} remote-images - Keep cross-origin `<img>` in copied HTML (default: replaced by alt text).
 * @attr {string} delimiter - Cell delimiter for tsv/csv (default tab/comma).
 * @attr {boolean} no-formula-guard - Do not prefix formula-like csv/tsv cells.
 * @attr {string} strip - Literal prefix removed from every line (e.g. `$ `).
 * @attr {boolean} trim - Trim trailing whitespace per line and surrounding blank lines.
 * @attr {string} language - Data only (e.g. code language), echoed in event details.
 * @attr {string} separator - Joiner for `values` (default newline).
 * @attr {boolean} unique - Remove duplicates from `values`.
 * @attr {string} url - Link to copy; relative URLs resolve against the document.
 * @attr {boolean} current-url - Copy the current page URL.
 * @attr {string} remove-params - Comma separated query parameters to drop from the link (list your secrets here).
 * @attr {boolean} keep-hash - Keep the `#fragment` (dropped by default).
 * @attr {boolean} copy-selection - Copy the text selection inside `for` (or the document).
 * @attr {number} max-length - Largest text, in characters.
 * @attr {number} max-bytes - Largest image, in bytes (default 20 MB).
 * @attr {number} timeout - Milliseconds before a pending `getValue` is aborted (0 = none).
 * @attr {boolean} allow-empty - Copy empty content instead of reporting `empty`.
 * @attr {boolean} no-fallback - Never use the legacy execCommand path.
 * @attr {string} label - Accessible name for icon-only buttons and the default text (visible text is never overridden).
 * @attr {boolean} icon-only - Slotted content is an icon; the accessible name comes from `label`.
 * @attr {number} success-duration - Milliseconds the success state (check icon, message) stays; 0 keeps it until `reset()`. Default 2000.
 * @attr {string} success-message - Text of the tooltip after a copy (default: localized "Copied"). Also the default announcement.
 * @attr {string} success-announcement - Text for the live region after a successful copy (default: `success-message`).
 * @attr {boolean} no-manual-fallback - Do not open the select-and-press-Ctrl+C prompt when the clipboard is denied or unavailable.
 * @attr {string} toast - Also show a stacked toast at `top|bottom` plus optional `-start|-end`.
 * @attr {boolean} show-count - Show how many times this button copied successfully (this page view only).
 * @attr {WarCopyAnimation} animation - `none | pulse | draw`; instant under `prefers-reduced-motion`.
 * @attr {number} preview-length - Show up to this many characters of the copied text (0 = off).
 * @attr {boolean} sensitive - Value is a secret: the preview is masked and the manual copy prompt never shows it. Implied for password sources.
 * @attr {boolean} preview-mask - Mask the preview only (the manual prompt is unaffected; use `sensitive` for secrets).
 * @attr {boolean} disable-when-empty - Block activation while the source is empty.
 * @attr {string} disabled-reason - Text explaining why the button is blocked (default for empty: localized "Nothing to copy").
 * @attr {boolean} show-reason - Show the reason visibly (it always describes the button for assistive technology).
 * @attr {boolean} loading - Pending state blocks activation (also set internally while copying, as aria-busy).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {WarTone} tone - Semantic colour role.
 * @attr {WarAppearance} appearance - Fill treatment.
 * @attr {WarCopySize} size - `xs | sm | md | lg | xl` (default `md`).
 * @attr {WarCopyVariant} variant - `filled | outlined | ghost`; takes precedence over `appearance` (use `appearance="soft"` for the soft fill).
 * @attr {WarShape} shape - `circle | rounded | square | pill` (default `rounded`); `circle` is round only with `icon-only`.
 * @attr {boolean} inline - Sits in running text: inherits the font size and aligns to the text baseline; no minimum touch target.
 * @attr {boolean} adornment - Sits inside the end of a field (absolutely positioned in the nearest positioned ancestor). With `for` pointing at an input, that input's end padding grows to keep text clear of the button.
 * @attr {boolean} overlay - Floats in the top end corner of its (positioned) parent, shown while the parent is hovered or has focus; always visible on touch devices.
 * @attr {boolean} reveal-on-hover - Visible only while the parent is hovered or has focus (stays keyboard reachable; always visible on touch, hidden in print).
 * @attr {WarCopyTooltipPlacement} tooltip-placement - `top | bottom | start | end` (default `bottom`); flips to the opposite side when it would leave the viewport.
 * @attr {number} tooltip-delay - Milliseconds before the icon-only name tooltip shows on hover (default 500; focus shows it at once).
 * @attr {string} hint - Small secondary text (such as a shortcut) after the label; described to assistive technology, not part of the name.
 * @attr {boolean} no-icon - Hide the default copy icon (the `start` slot still works).
 * @attr {WarCopyFallback} fallback - Selection fallback strategy: `auto | selection | none` (default `auto`).
 * @attr {boolean|string} mask - Hide the value in previews and event logs while copying the real text. Pass `true` (or bare `mask`) for default bullets, a custom string, or a function property.
 * @attr {number} clear-after - Milliseconds after a copy to clear the clipboard (0 = off). Shows a live countdown and skips clearing if the clipboard changed.
 * @attr {boolean|string} confirm - Require confirmation before copying sensitive data. Pass `true`, a custom prompt string, or an async/sync predicate function property.
 * @attr {string} shortcut - Global keyboard shortcut that triggers copy (e.g. `Mod+Shift+C`), ignoring typing fields, IME composition, and native copy when text is selected.
 * @attr {string} persist-key - Storage key used to remember format/settings across reloads.
 * @attr {WarCopyTheme} theme - `auto | light | dark | high-contrast`. Sets `data-war-theme` on the host so tokens switch in pure CSS without flicker; `auto` follows the nearest `data-theme`/`data-war-theme` region and system preference.
 * @attr {WarCopyDensity} density - `compact | comfortable | spacious`. Changes spacing independently of `size`; inherited from `data-war-density` or `WarUIConfig` when unset.
 * @attr {boolean} selected - Selected state; reflected as `:state(selected)` and `data-state`.
 * @attr {string} brand - Brand colour (`#rgb`/`#rrggbb`) or JSON `BrandInput` applied without inline style attributes.
 * @attr {string} palette - Named colour palette (`blues | orange-blue | okabe-ito | brand`) for preview and status tokens.
 * @attr {number} font-scale - Scale factor (0.5 to 3) applied to typography size tokens.
 * @attr {string} nonce - CSP nonce used when a fallback `<style>` element is required.
 * @attr {string} locale - BCP 47 locale for texts, numbers, dates and default direction; falls back to `lang` or the page locale.
 * @attr {string} numbering-system - Numbering system for displayed digits (e.g. `arab`, `deva`).
 * @attr {string} date - ISO date string or timestamp formatted in the active locale.
 * @attr {string} calendar - Calendar system for `date` (e.g. `gregory`, `islamic`, `japanese`).
 * @attr {string} time-zone - IANA time zone for `date` (e.g. `UTC`, `Asia/Riyadh`).
 * @attr {string} currency - ISO 4217 currency code for numeric formatting (e.g. `EUR`, `USD`).
 * @attr {string} unit - Measurement unit for numeric formatting (e.g. `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Unit system (`metric | imperial`) for automatic unit conversion hints.
 * @attr {number} numeric-value - Numeric value parsed with digit normalization while keeping underlying data plain.
 * @attr {'isolate' | 'plaintext' | 'none'} bidi - Bidirectional isolation mode for labels and previews (default `isolate`).
 * @attr {number} abbreviate - Maximum grapheme length for the displayed label; keeps the full label in tooltips and accessible text.
 * @attr {number} truncate-middle - Maximum grapheme length for safe middle-truncation of displayed labels.
 * @attr {boolean} pseudo-locale - Renders accented, lengthened pseudo-localised text for layout testing.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode (`horizontal-tb | vertical-rl | vertical-lr`).
 * @attr {string} line-height - Line height override for tall or complex scripts.
 * @attr {boolean} sort-values - Sort `values` using `Intl.Collator` for the active locale before joining.
 * @slot - Label (default: localized "Copy").
 * @slot start - Leading content such as an icon.
 * @slot end - Trailing content.
 * @slot success - Icon shown during the success state (default: a check mark).
 * @slot error - Icon shown during the error state (default: a cross).
 * @slot header - Optional custom header content rendered above the button.
 * @slot tooltip - Custom tooltip markup replacing the default tooltip text while keeping behaviour.
 * @slot empty - Custom empty-state content shown instead of the default reason while empty.
 * @fires {CustomEvent<WarCopyBeforeEventDetail>} war-copy-before - Cancelable, fires before `beforeCopy` and `war-copy` so hosts can cancel or override the value.
 * @fires {CustomEvent<WarCopyDetail>} war-copy - Cancelable, before anything is written.
 * @fires {CustomEvent<WarCopySuccessDetail>} war-copy-success - After a successful write.
 * @fires {CustomEvent<WarCopyErrorDetail>} war-copy-error - When copying failed or was canceled.
 * @fires {CustomEvent<WarCopyStateDetail>} war-copy-state-change - When the read-only `state` changes (also `:state(success|error)` and `data-state`).
 * @fires {CustomEvent<WarCopyEmptyDetail>} war-copy-empty-change - When `disable-when-empty` starts or stops finding nothing to copy.
 * @fires {CustomEvent<WarCopyClearDetail>} war-copy-clear - When an auto-clear clipboard timer finishes, is skipped, or is denied.
 * @fires {CustomEvent<WarCopyInteractionDetail>} war-copy-interaction - Analytics-free, privacy-safe plain interaction hook for host measurement.
 * @fires {CustomEvent<WarCopyLocaleChangeDetail>} war-copy-button-locale-change - When the effective locale or direction changes at runtime.
 * @csspart base - Native button.
 * @csspart header - Header wrapper for the `header` slot.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @csspart icon - Success check icon.
 * @csspart spinner - Loading indicator.
 * @csspart count - Copy counter.
 * @csspart tooltip - Message next to the button.
 * @csspart copy-icon - Default copy icon (replaced by the `start` slot).
 * @csspart error-icon - Error icon.
 * @csspart hint - Secondary text.
 * @csspart preview - Preview of the copied text.
 * @csspart reason - Why the button is blocked.
 * @csspart empty - Empty state wrapper for the `empty` slot.
 * @csspart status - Live region announcing copy results.
 * @csspart manual - Manual selection prompt (textarea).
 * @csspart countdown - Active auto-clear clipboard countdown indicator.
 * @csspart confirm - Confirmation dialog popover.
 * @csspart confirm-message - Confirmation dialog prompt text.
 * @csspart confirm-actions - Confirmation dialog button bar.
 * @csspart confirm-accept - Confirmation accept button.
 * @csspart confirm-cancel - Confirmation cancel button.
 * @csspart list - Data-driven copy item list (`items`).
 * @csspart item - Single row in `items` list.
 * @csspart item-label - Row label in `items` list.
 * @csspart item-value - Row value preview in `items` list.
 * @csspart item-button - Row copy button in `items` list.
 * @csspart list-empty - Empty state shown when `items` is empty.
 * @cssprop --war-copy-button-background - Custom background.
 * @cssprop --war-copy-button-foreground - Custom foreground.
 * @cssprop --war-copy-button-border - Custom border color.
 * @cssprop --war-copy-button-border-width - Border thickness.
 * @cssprop --war-copy-button-radius - Corner radius (overrides the shape).
 * @cssprop --war-copy-button-padding-inline - Inline padding (adjusted by density).
 * @cssprop --war-copy-button-padding-block - Block padding (adjusted by density).
 * @cssprop --war-copy-button-gap - Gap between button parts (adjusted by density).
 * @cssprop --war-copy-button-min-block-size - Minimum block size.
 * @cssprop --war-copy-button-font-family - Font family.
 * @cssprop --war-copy-button-font-size - Font size.
 * @cssprop --war-copy-button-font-weight - Font weight.
 * @cssprop --war-copy-button-numeric - Numeric style (`font-variant-numeric`, default `tabular-nums`).
 * @cssprop --war-copy-button-shadow - Button elevation shadow.
 * @cssprop --war-copy-button-tooltip-background - Tooltip background.
 * @cssprop --war-copy-button-tooltip-foreground - Tooltip foreground.
 * @cssprop --war-copy-button-tooltip-radius - Tooltip corner radius.
 * @cssprop --war-copy-button-tooltip-shadow - Tooltip elevation shadow.
 * @cssprop --war-copy-button-preview-font-family - Preview font family.
 * @cssprop --war-copy-button-preview-color - Preview text colour.
 * @cssprop --war-copy-button-status-accent - Status accent colour.
 * @cssprop --war-copy-button-overlay-offset - Distance of `overlay` from the corner of the parent.
 * @cssprop --war-copy-button-adornment-offset - Distance of `adornment` from the end of the field.
 * @cssprop --war-copy-button-hint-max-size - Widest the hint grows before it is cut with an ellipsis (default 8ch).
 * @cssprop --war-copy-toast-background - Toast background (toasts live in the page, not in the shadow root).
 * @cssprop --war-copy-toast-foreground - Toast text color.
 * @cssprop --war-copy-toast-radius - Toast corner radius.
 * @cssprop --war-copy-button-animation-duration - Length of the pulse/draw animation.
 */
export class WarCopyButton extends CopyRenderBase {
  /** Loaded when one of their properties is set; `copy-button/full` loads all. */
  static override features = defineFeatures(COPY_BUTTON_FEATURES);

  /** Enable development-time accessibility warnings (e.g. missing label). */
  static development = false;

  /** Keys the copy button responds to, exposed for help screens. */
  static get keymap(): readonly WarCopyKeymapEntry[] {
    return COPY_BUTTON_KEYMAP;
  }

  static readonly tokens = copyButtonTokens;

  static readonly parts = COPY_PARTS;
  static readonly states = COPY_STATES;
  static override properties = {
    tokens: { attribute: false },
    ...COPY_BUTTON_PROPERTIES,
  };

  /** Registers global message overrides for all `war-copy-button` instances in a locale. */
  static setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    return setCopyButtonLocaleMessages(locale, catalog, WarCopyButton.instances);
  }

  /** Per-instance CSS custom property overrides applied via CSSOM/adopted sheet (property only). */
  declare tokens: Readonly<Record<string, string>> | undefined;

  /** Registers per-instance message overrides, returning any rejected invalid templates. */
  setMessages(
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    return setMessages(getCopyButtonHost(this), catalog);
  }

  /** Keys the button responds to, for help screens. */
  get keymap(): readonly WarCopyKeymapEntry[] {
    return keymap();
  }

  static override styles: CSSResultGroup = [
    WarElement.styles,
    COPY_BUTTON_CORE_STYLES,
    COPY_BUTTON_LAYOUT_STYLES,
    COPY_BUTTON_STATES_STYLES,
  ];

  /** Holds the first paint of a themed button; server painted markup hydrates at once. */
  protected override scheduleUpdate(): void | Promise<unknown> {
    const isThemed = Boolean(
      this.brand || this.palette || this.customPalette || this.tokens || this.fontScale,
    );
    if (this.hasUpdated || !isThemed || this.renderRoot.querySelector('[part]'))
      return super.scheduleUpdate();
    return loadFeature(this, 'theme').then(() => super.scheduleUpdate());
  }

  /** Reference states for visual regression and accessibility audits. */
  static readonly referenceStates: readonly WarCopyReferenceState[] =
    COPY_BUTTON_REFERENCE_STATES;
}

defineWarElement('copy-button', WarCopyButton);

declare global {
  interface HTMLElementTagNameMap {
    'war-copy-button': WarCopyButton;
  }
}
