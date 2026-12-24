import { css, type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { createLazyFeatures, setFeatureDefaults } from '../../base/lazy-feature-index.js';
import { WarElement } from '../../base/war-element.js';
import type { BUILTIN_BUTTON_INTENTS, ButtonContrastMode } from './button-colors-base.js';
import type { WarButtonBreakpointKey, WarButtonBreakpointMap, WarButtonBreakpoints, WarButtonContentAlign, WarButtonCustomSize, WarButtonDensity, WarButtonHitArea, WarButtonHitAreaPointer, WarButtonIconAlign, WarButtonNamedSize, WarButtonOverflow, WarButtonResponsiveMode, WarButtonSelfAlign, WarButtonShape, WarButtonSize, WarButtonStableWidth, WarButtonTextAlign } from './button-layout.js';
import type { ALL_VARIANTS, BUTTON_THEMES, COLOR_SCHEMES, FORCED_STATES, LINK_UNDERLINES, VISUAL_VARIANTS } from './button-options.js';
import { buttonStyles } from './button-styles.js';
import { ButtonBaseStyle } from './button-base-style.js';


export type WarButtonVisualVariant = (typeof VISUAL_VARIANTS)[number];
export type WarButtonVariant = (typeof ALL_VARIANTS)[number];
export type WarButtonIntent =
  (typeof BUILTIN_BUTTON_INTENTS)[number] | 'custom' | (string & {});
export type {
  WarButtonBreakpointKey,
  WarButtonBreakpointMap,
  WarButtonBreakpoints,
  WarButtonContentAlign,
  WarButtonCustomSize,
  WarButtonDensity,
  WarButtonHitArea,
  WarButtonHitAreaPointer,
  WarButtonIconAlign,
  WarButtonNamedSize,
  WarButtonOverflow,
  WarButtonResponsiveMode,
  WarButtonSelfAlign,
  WarButtonShape,
  WarButtonSize,
  WarButtonStableWidth,
  WarButtonTextAlign,
};
export type WarButtonType = WarButton['type'];
export type WarButtonUnderline = (typeof LINK_UNDERLINES)[number];
export type WarButtonContrastMode = ButtonContrastMode;
export type WarButtonTheme = (typeof BUTTON_THEMES)[number];
export type WarButtonColorScheme = (typeof COLOR_SCHEMES)[number];
export type WarButtonForcedState = (typeof FORCED_STATES)[number];

export interface WarButtonDevWarning {
  readonly code: string;
  readonly message: string;
  readonly prop: string;
  readonly value: string;
  readonly suggestion: string;
}

/**
 * Themed native button or link supporting visual variants, semantic intents,
 * custom contrast-safe colors, inverse surfaces, elevation, gradients, toggle states,
 * and responsive sizing, shapes, density, truncation, hit-area, and provider defaults.
 * @tag war-button
 * @attr {string} variant - Visual variant (`solid | tonal | outlined | ghost | link | elevated | gradient`, plus legacy `primary | secondary | tertiary | danger`). Defaults to `solid`.
 * @attr {string} intent - Semantic intent (`primary | secondary | neutral | success | warning | danger | info | custom`, or a registered intent name). Defaults to `primary`.
 * @attr {string} custom-color - Base hex/rgb/hsl color used when `intent="custom"`.
 * @attr {string} label-color - Optional label color override for custom/gradient buttons.
 * @attr {string} contrast-mode - Label contrast handling (`auto | enforce | off`). Defaults to `auto`.
 * @attr {boolean} inverse - Renders on-dark surface tokens; inherits from `[data-war-inverse]` / `[data-war-surface="inverse"]` ancestors when omitted.
 * @attr {boolean} dashed - Dashed add-action styling on `outlined` and `ghost` variants.
 * @attr {boolean} block - Alias of `full-width`; expands button to fill container width.
 * @attr {boolean} cta - High-emphasis call-to-action sizing and weight (ignored on `link` variant).
 * @attr {boolean} attention - Subtle finite attention animation when `cta` is set (disabled under `prefers-reduced-motion`).
 * @attr {number} elevation - Elevation shadow level (`0..3`, default `1`) for `variant="elevated"`.
 * @attr {string} gradient-from - Custom gradient start color for `variant="gradient"`.
 * @attr {string} gradient-to - Custom gradient end color for `variant="gradient"`.
 * @attr {number} gradient-angle - Gradient angle in degrees (default `135`) for `variant="gradient"`.
 * @attr {string} underline - Underline behavior for `variant="link"` (`always | hover | none`). Defaults to `always`.
 * @attr {string} as - Force rendered element tag (`button | a`).
 * @attr {boolean} focusable-when-disabled - Alias of `soft-disabled`: keep in tab order with `aria-disabled="true"`.
 * @attr {boolean} intent-icon - Render the default decorative icon for built-in intents when no start slot or `start-icon` is present.
 * @attr {string} start-icon - Named icon (`primary | secondary | neutral | success | warning | danger | info | plus | check | error | close | arrow-right | arrow-left | chevron-right | chevron-left`) or glyph.
 * @attr {string} theme - Theme override (`auto | light | dark | high-contrast`).
 * @attr {string} color-scheme - Color scheme adaptation (`light | dark | system`).
 * @attr {boolean} forced-colors - Emulate Windows forced-colors mode.
 * @attr {string} forced-state - Force interaction visual state (`rest | hover | active | focus | disabled`).
 * @attr {string} size - Size of the control (`xs | sm | md | lg | xl`, custom size object, or breakpoint map; invalid values fall back to `md`).
 * @attr {string} density - Density mode (`compact | comfortable | spacious`, or breakpoint map). Defaults to `comfortable`.
 * @attr {string} shape - Corner shape (`default | square | rounded | pill | circle`, or breakpoint map). Defaults to `default`.
 * @attr {string} icon-size - Override size for icons and spinner without changing button height.
 * @attr {boolean} fluid - Grow and shrink inside flex/grid containers (`flex: 1 1 0`, `place-self: stretch`).
 * @attr {string} self-align - Grid self-alignment (`stretch | start | center | end`).
 * @attr {string} min-width - Minimum inline size (`CSS length` or `number` px).
 * @attr {string} max-width - Maximum inline size (`CSS length` or `number` px).
 * @attr {string} overflow - Label overflow mode (`visible | ellipsis | wrap | clip`, or breakpoint map). Defaults to `visible`.
 * @attr {boolean} truncate-tooltip - Show full label tooltip on hover/focus when truncated.
 * @attr {number} max-lines - Maximum lines before clamping with ellipsis in `overflow="wrap"` mode.
 * @attr {string} icon-align - Vertical icon alignment for multi-line labels (`center | top`). Defaults to `center`.
 * @attr {string} text-align - Text alignment inside multi-line labels (`start | center | end`).
 * @attr {string} content-align - Logical horizontal alignment (`start | center | end | space-between`, or breakpoint map). Defaults to `center`.
 * @attr {boolean} mirror-icons-in-rtl - Mirror directional icons in RTL contexts.
 * @attr {string} responsive - Responsive breakpoint source (`viewport | container`). Defaults to `viewport`.
 * @attr {string} container-name - Optional named CSS container when `responsive="container"`.
 * @attr {string} hit-area - Minimum touch target (`none | aa | aaa` or CSS length/px) independent of visual bounds.
 * @attr {string} hit-area-pointer - When hit-area extension activates (`always | coarse`). Defaults to `always`.
 * @attr {string} stable-width - Keep width stable across label/state changes (`false | true | lock | string[]`).
 * @attr {WarTone} tone - Legacy semantic colour role; maps to `intent` when `intent` is omitted.
 * @attr {WarAppearance} appearance - Legacy fill treatment (`filled | outlined | soft`); maps to `variant` when `variant` is omitted.
 * @attr {boolean} full-width - Fill the available inline space.
 * @attr {boolean} icon-only - Display the default slot as an icon.
 * @attr {string} label - Explicit accessible name.
 * @attr {boolean} loading - Pending state blocks activation.
 * @attr {string} label-while-loading - What happens to the label while `loading`: `keep` (default), `hide` (visually hidden, still the accessible name) or `replace` (shows `loading-text`).
 * @attr {string} loading-text - Replacement label used by `label-while-loading="replace"`.
 * @attr {boolean} preserve-width - Keeps the button's width while `loading` (default true); `preserve-width="false"` lets it resize. When the spinner and the label do not fit in that width, only the spinner shows, centred, and the label stays the accessible name.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {string} href - Render a link instead of a button.
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {string} download - Suggested download name.
 * @attr {WarButtonType} type - Native form action.
 * @attr {string} form - ID of the associated form.
 * @attr {string} name - Submitter name.
 * @attr {string} value - Submitter value.
 * @attr {boolean} pressed - Toggle state: `true` or `false` exposes `aria-pressed`; omitted keeps a plain button.
 * @attr {string} description - Extra accessible description of the button (`aria-description`). Not applied in link mode.
 * @attr {'auto' | 'reduce'} motion - `reduce` stops animations and transitions even without `prefers-reduced-motion`.
 * @attr {string} focus-fallback - ID of the element that receives focus when a focused button becomes disabled or is removed.
 * @slot - Visible label or icon.
 * @slot start - Leading content.
 * @slot end - Trailing content.
 * @fires {CustomEvent<{type:string}>} war-click - Cancelable event before activation.
 * @fires {CustomEvent<{pressed:boolean}>} war-button-pressed-change - Fired when a standalone toggle button changes `pressed`.
 * @fires {CustomEvent<{truncated:boolean}>} war-button-overflow-change - Fired when label truncation starts or stops.
 * @fires {CustomEvent<{ratio:number;required:number;foreground:string;background:string;variant:string;intent:string}>} war-button-contrast-warning - Fired when custom or gradient label contrast falls below 4.5:1.
 * @fires {CustomEvent<{code:string;message:string;prop:string;value:string;suggestion:string}>} war-button-dev-warning - Fired in development mode for invalid props or conflicting modifiers.
 * @csspart base - Native control.
 * @csspart label - Label wrapper.
 * @csspart label-slot - Slot wrapper inside label when `stable-width` candidates are used.
 * @csspart label-candidate - Hidden candidate text for `stable-width` width reservation.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @csspart intent-icon - Built-in intent or start icon graphic.
 * @csspart spinner - Loading indicator.
 * @csspart tooltip - Full-label tooltip displayed when truncated and `truncate-tooltip` is set.
 * @cssprop --war-button-background - Custom background.
 * @cssprop --war-button-foreground - Custom foreground.
 * @cssprop --war-button-border - Custom border color.
 * @cssprop --war-button-border-width - Border width.
 * @cssprop --war-button-radius - Corner radius of the control (set by WarButtonGroup to join buttons).
 * @cssprop --war-button-radius-rounded - Corner radius when `shape="rounded"`.
 * @cssprop --war-button-height - Explicit button height.
 * @cssprop --war-button-padding-inline - Inline padding of the button.
 * @cssprop --war-button-padding-block - Block padding of the button.
 * @cssprop --war-button-min-height - Minimum block size.
 * @cssprop --war-button-min-width - Minimum inline size.
 * @cssprop --war-button-max-width - Maximum inline size.
 * @cssprop --war-button-icon-size - Icon and spinner size.
 * @cssprop --war-button-density-scale - Density scale factor.
 * @cssprop --war-button-gap - Gap between start, label, and end content.
 * @cssprop --war-button-font-family - Font family.
 * @cssprop --war-button-font-size - Font size.
 * @cssprop --war-button-font-weight - Font weight.
 * @cssprop --war-button-line-height - Line height when `overflow="wrap"`.
 * @cssprop --war-button-shadow - Box shadow override.
 * @cssprop --war-button-hover-opacity - State-layer opacity on hover.
 * @cssprop --war-button-active-opacity - State-layer opacity on active press.
 * @cssprop --war-button-focus-ring-color - Focus-visible outline color.
 * @cssprop --war-button-focus-ring-width - Focus-visible outline width.
 * @cssprop --war-button-focus-ring-offset - Focus-visible outline offset.
 * @cssprop --war-button-gradient-from - Gradient start color.
 * @cssprop --war-button-gradient-to - Gradient end color.
 * @cssprop --war-button-gradient-angle - Gradient angle.
 * @cssprop --war-button-label-min-size - Minimum inline size of the label.
 * @cssprop --war-button-label-overflow - Overflow of the label (for example `hidden` to truncate).
 * @cssprop --war-button-label-text-overflow - Text overflow of the label (for example `ellipsis`).
 * @cssprop --war-button-label-white-space - White space of the label (for example `nowrap`).
 */
export class WarButton extends ButtonBaseStyle {
  
  /**
   * Every function of the button lives in `feature-index.ts`, which downloads when a trigger fires:
   * a property that differs from its default, a listener for one of the events below, an
   * ancestor that matches the context below, or development mode. `button/full` loads all of them.
   */
  static override features = createLazyFeatures();

  /**
   * @exception The core needs this one-line loader to download the lazy feature index; without it
   * the index could not be reached. It is the only line the index adds to the core.
   */
  static override featureIndex = () => import('./feature-index.js');

  static override featureTriggers = {
    events: [
      'war-before-state-change',
      'war-state-change',
      'war-theme-change',
      'war-click',
      'war-activate',
      'war-press-start',
      'war-press-up',
      'war-press-cancel',
      'war-press-end',
      'war-long-press',
      'war-hold-confirm',
      'war-activate-vetoed',
      'war-copy',
      'war-copyerror',
    ],
    context:
      'war-config-provider,war-ui-config,[data-war-density],[data-war-theme],[data-theme],.dark,[data-war-inverse],[data-war-surface],war-card[inverse],[form],[aria-label],[aria-labelledby],[dir]',
  };

  static readonly formAssociated = true;

  static development = false;

  /**
   * Registers a named custom intent from a single base color; the colour parser loads on demand.
   * @exception Core exception: public static API that must exist on the class from the first load; it is a one-line stub that imports the real work (`functions/theme/set-registered-intent`) on first call.
   */
  static async registerIntent(name: string, color: string): Promise<boolean> {
    return (
      await import('../../functions/theme/set-registered-intent.js')
    ).setRegisteredIntent(name, color);
  }

  static override styles: CSSResultGroup = css`
    @layer war.base, war.components;
    @layer war.components {
      ${WarElement.styles}
      ${buttonStyles}
    }
  `;

  /**
   * True when the browser can vibrate.
   * @exception Core exception: public synchronous static API; a lazy module could only answer asynchronously, which would break its contract.
   */
  static isHapticSupported(): boolean {
    return typeof globalThis.navigator?.vibrate === 'function';
  }

  /** Features such as `color` load while another one updates: wait for them too. */
  protected override getUpdateComplete(): Promise<boolean> {
    return this.getFeaturesSettled(super.getUpdateComplete());
  }

  constructor() {
    super();
    setFeatureDefaults(this);
  }
}

defineWarElement('button', WarButton);
