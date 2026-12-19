import { DividerProperties1 } from './divider-properties-1.js';
import { DividerProperties2 } from './divider-properties-2.js';
import { DividerProperties3 } from './divider-properties-3.js';
import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { WarDividerBreakpoint, WarDividerContext } from './divider-contexts.js';
import { en as dividerEnglish } from '@warlockcode/warui-core/i18n/messages/divider';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarDividerAnnounceLevel, WarDividerTextAlternative, WarDividerKeyBinding, WarDividerKeyboardAlternative, WarDividerItem, WarDividerLabelPosition, WarDividerLabelOrientation, WarDividerOffset, WarDividerOrientation, WarDividerLineStyle, WarDividerGradient, WarDividerInset, WarDividerSpacing, WarDividerCap, WarDividerPattern, WarDividerAlign, WarDividerSelfAlign, WarDividerVariant } from './divider-types.js';
import { DIVIDER_LAYOUT_STYLES } from './divider-styles-layout.js';
import { DIVIDER_APPEARANCE_STYLES } from './divider-styles-appearance.js';
import { DIVIDER_STATES_STYLES } from './divider-styles-states.js';

export type { WarDividerAnnounceLevel, WarDividerTextAlternative, WarDividerMotion, WarDividerKeyBinding, WarDividerKeyboardAlternative, WarDividerItem, WarDividerItemState, WarDividerLabelPosition, WarDividerLabelOrientation, WarDividerOffset, WarDividerOrientation, WarDividerLineStyle, WarDividerGradient, WarDividerInset, WarDividerSpacing, WarDividerCap, WarDividerPattern, WarDividerAlign, WarDividerSelfAlign, WarDividerVariant } from './divider-types.js';
export { WAR_DIVIDER_KEYMAP, parseThickness, parseLength } from './divider-constants.js';

registerMessages('divider', 'en', dividerEnglish);

export type { WarDividerBreakpoint, WarDividerContext };

/**
 * Line that separates content, horizontal or vertical.
 * @tag war-divider
 * @attr {WarDividerOrientation} orientation - `horizontal | vertical`; invalid values fall back to `horizontal`.
 * @attr {WarDividerLineStyle} line-style - `solid | dashed | dotted | double`; invalid values fall back to `solid`.
 * @attr {string} thickness - `thin | medium | thick` or pixels (`3`, `3px`); invalid values are ignored.
 * @attr {string} length - Fixed or percent length (`120px`, `50%`); invalid values are ignored.
 * @attr {WarDividerAlign} align - Placement of a shorter line: `start | center | end`.
 * @attr {string} tone - Colour role from the shared vocabulary; defaults to a subtle border colour.
 * @attr {number} opacity - Line opacity from 0 to 1; invalid values are ignored.
 * @attr {WarDividerGradient} gradient - `none | fade | fade-start | fade-end`.
 * @attr {WarDividerInset} inset - `none | start | both`; indents the line from the inline start or both sides.
 * @attr {WarDividerSpacing} spacing - Space around the line: `none | xs | sm | md | lg | xl`.
 * @attr {WarDividerCap} cap - `butt | round`.
 * @attr {WarDividerPattern} pattern - `none | wavy | zigzag | unread`; `unread` styles a new-messages marker with the danger tone.
 * @attr {boolean} hairline - One device pixel, crisp at any density.
 * @attr {boolean} draw-in - Draws the line in when it enters the viewport; instant under reduced motion.
 * @attr {string} label - Text label shown on the line; truncates with an ellipsis.
 * @attr {WarDividerLabelPosition} label-position - `start | center | end`; invalid values fall back to `center`.
 * @attr {WarDividerOffset} label-offset - Spacing token between the label and the line start; invalid values are ignored.
 * @attr {boolean} label-background - Surface-coloured label background so the line looks cut.
 * @attr {WarDividerLabelOrientation} label-orientation - `upright | rotated` on vertical dividers.
 * @attr {string} heading - Heading level `1`-`6`; renders the label as a section title.
 * @attr {string} action - Text of an action button; fires `war-divider-action`.
 * @attr {number} count - Counted label, announced politely when it changes.
 * @attr {string} date - ISO date shown as a locale-aware label (`Today`, `Yesterday`).
 * @attr {string} locale - BCP 47 locale for labels, dates and numbers; defaults to `lang` or the page.
 * @attr {string} numbering-system - Numbering system such as `arab` or `deva`.
 * @attr {string} calendar - Optional Intl calendar for dates.
 * @attr {string} time-zone - Optional IANA time zone for dates.
 * @attr {string} currency - ISO currency code for numeric labels.
 * @attr {string} unit - Intl unit identifier for numeric labels.
 * @attr {string} unit-system - `metric | imperial`; converts a supported unit for display only.
 * @attr {string} writing-mode - CSS writing mode for the label.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; visual stress mode for localization QA.
 * @attr {string} bidi - `isolate | plaintext | none`; label text is isolated by default.
 * @prop {Intl.NumberFormatOptions} numberFormat - Locale-aware number formatting options.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - Effective locale or direction changed.
 * @attr {boolean} collapsible - Label becomes a toggle; exposes `aria-expanded` and fires `war-divider-toggle`.
 * @attr {boolean} expanded - Collapsible state, defaults to true.
 * @attr {number} max-lines - Wraps the label onto at most this many lines (1-6); overflow is exposed in the title.
 * @attr {string} theme - `light | dark | auto | high-contrast`; scopes the theme to this divider (mirrors `data-war-theme`). `auto` and invalid values inherit.
 * @attr {string} density - `compact | normal | comfortable`; scopes the density (mirrors `data-war-density`). Invalid values inherit.
 * @attr {string} size - `sm | md | lg`; scales the label text. Invalid values fall back to `md`.
 * @attr {string} data-state - Reflected state: space separated `empty | labelled | collapsed | expanded`; also exposed as `:state()`.
 * @attr {WarDividerContext} for - Layout context preset: `list | menu | toolbar | section | form | table`. `list` hides the divider after the last item, `menu` and `toolbar` also hide it at the edges, `toolbar` is vertical, `table` is decorative (`role="none"`). Context spacing applies while `spacing` is `none`. Invalid values are ignored.
 * @attr {WarDividerBreakpoint} hide-below - Hides the divider below `sm | md | lg | xl` (640, 768, 1024, 1280 px). Invalid values are ignored.
 * @attr {string} responsive - Orientation rules by breakpoint, for example `vertical md:horizontal`. The unprefixed entry is the base rule; invalid entries are ignored.
 * @attr {boolean} resizable - Turns the divider into a focusable splitter handle (`role="separator"` with `aria-valuenow`); arrows, Page keys, Home and End change the value, dragging works with pointer and touch.
 * @attr {number} value - Resizable position between `min` and `max`; defaults to the middle and is clamped.
 * @attr {number} min - Resizable lower limit, default 0.
 * @attr {number} max - Resizable upper limit, default 100.
 * @attr {number} step - Resizable keyboard step, default 1.
 * @attr {WarDividerVariant} variant - `line | text`; `text` draws the decorative text token `--war-divider-text` instead of a line. Invalid values fall back to `line`.
 * @attr {WarDividerSelfAlign} self-align - Alignment of the divider as a flex or grid child: `start | center | end | stretch`. Invalid values are ignored.
 * @fires {CustomEvent<{value:number}>} war-resize-start - A resizable drag started.
 * @fires {CustomEvent<{value:number}>} war-resize - The resizable value changed by keyboard or drag.
 * @fires {CustomEvent<{value:number}>} war-resize-end - A resizable drag ended.
 * @cssprop --war-divider-text - Content of the `text` variant, for example `'* * *'`.
 * @cssprop --war-divider-text-spacing - Letter spacing of the `text` variant.
 * @attr {boolean} decorative - Hides the line from assistive tools (`role=none`, `aria-hidden`). Default false: a labelled or plain divider is exposed as a separator.
 * @attr {string} print-mode - `auto | hide | black`; `hide` omits the line in print, `black` prints it in black.
 * @attr {string} surface - `auto | strong`; `strong` uses the stronger border token for busy surfaces.
 * @attr {boolean} hide-when-empty - Hides the divider when the previous or next sibling is missing or empty.
 * @attr {number} render-budget - Frame budget in ms for `perf`; default 16.
 * @attr {boolean} test-hooks - Adds `data-testid` hooks and records `eventLog`.
 * @attr {string} fixed-locale - Pins the locale for identical output everywhere.
 * @attr {string} resize-mode - `observe | off`.
 * @attr {number} min-size - Width in px below which the compact layout applies.
 * @attr {boolean} invalid - Shows the invalid-data state.
 * @attr {string} empty-content - Text shown for an empty `items` list.
 * @attr {boolean} lazy-parts - Creates the item list only when visible.
 * @attr {boolean} lazy - Loads rare features on first use.
 * @attr {boolean} diagnose - Collects local diagnostics.
 * @attr {number} max-points - Largest number of items drawn; 0 is unlimited.
 * @attr {string} sampling - `window | sample | aggregate`.
 * @attr {number} window-start - First item of the window.
 * @attr {boolean} animate-updates - Animates updates; false makes the divider static.
 * @attr {boolean} loading - Shows a skeleton line and sets `aria-busy`.
 * @attr {string} announce-level - `off | minimal | verbose`; how much is announced through the single polite live region. Defaults to `minimal`.
 * @attr {string} text-alternative - `none | visible | sr-only`; renders the description as text, visible or only for assistive technology. Defaults to `none`.
 * @attr {string} motion - `auto | reduce | full`; `auto` follows the system preference. Defaults to `auto`.
 * @attr {boolean} show-on-focus - Shows the tooltip when the label control gains focus. Defaults to true.
 * @attr {boolean} touch-targets - Enlarges the toggle and action to at least 44 CSS pixels and lets the label wrap.
 * @fires {CustomEvent<{type:string}>} war-divider-interaction - Plain, telemetry-free report of each toggle or action, after the specific event.
 * @fires {CustomEvent<{key:string,action:string}>} war-divider-key - A documented key was pressed on a control.
 * @slot tooltip - Text used as the label tooltip.
 * @slot - Rich label content.
 * @slot icon - Icon beside the label.
 * @slot action - Custom action content.
 * @fires {CustomEvent<{error:unknown,message:string}>} war-divider-error - The items provider or label formatter failed; the last good items stay.
 * @fires {CustomEvent<{width:number,height:number,compact:boolean}>} war-divider-size - The container size changed.
 * @fires {CustomEvent<{feature:string,state:string}>} war-divider-feature-state - A lazily loaded feature changed state.
 * @fires {CustomEvent<Record<string, never>>} war-divider-action - The action button was activated.
 * @fires {CustomEvent<{expanded:boolean}>} war-divider-toggle - The collapsible state changed.
 * @csspart label - Label wrapper.
 * @csspart icon - Icon slot wrapper.
 * @csspart text - Label text.
 * @csspart action - Action button.
 * @csspart toggle - Collapsible toggle button.
 * @csspart line - The drawn line.
 * @csspart tooltip - Details shown on hover or focus.
 * @csspart description - Text alternative of the divider.
 * @cssprop --war-divider-color - Custom line colour.
 * @cssprop --war-divider-duration - Draw-in duration.
 * @cssprop --war-divider-gap - Space around the divider.
 * @cssprop --war-divider-label-gap - Space between label and line.
 * @cssprop --war-divider-label-color - Label colour.
 * @cssprop --war-divider-label-font-size - Label font size.
 * @cssprop --war-divider-label-font-weight - Label font weight.
 * @cssprop --war-divider-label-background - Label background when `label-background` is set.
 * @cssprop --war-divider-label-radius - Label corner radius.
 * @cssprop --war-divider-label-padding - Label inline padding.
 */
export class WarDivider extends DividerProperties3 {

  /** Loaded when `resizable` is set; `divider/full` loads all. */
  static override features = defineFeatures({
    resize: {
      props: { resizable: false },
      load: () => import('./features/resize.js'),
    },
  });
  static override properties = {
    ...DividerProperties1.properties,
    ...DividerProperties2.properties,
    ...DividerProperties3.properties,
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    DIVIDER_LAYOUT_STYLES,
    DIVIDER_APPEARANCE_STYLES,
    DIVIDER_STATES_STYLES,
  ];
  constructor() {
    super();
    this.addEventListener('keydown', this.onResizeKey);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('pointermove', this.onPointerMove);
    this.addEventListener('pointerup', this.onPointerEnd);
    this.addEventListener('pointercancel', this.onPointerEnd);
  }
}

defineWarElement('divider', WarDivider);
