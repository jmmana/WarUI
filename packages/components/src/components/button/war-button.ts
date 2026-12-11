import {
  css,
  html,
  nothing,
  unsafeCSS,
  type CSSResult,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { html as staticHtml, literal } from 'lit/static-html.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import {
  WAR_APPEARANCES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarTone,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import {
  BUILTIN_BUTTON_INTENTS,
  closestOption,
  deriveIntentPalette,
  evaluateGradientContrast,
  getRegisteredIntent,
  intentRegistryChanges,
  parseButtonColor,
  registerIntent,
  type ButtonContrastMode,
  type WarButtonContrastWarning,
} from './button-colors.js';
import {
  resolveButtonProviderConfig,
  watchButtonConfig,
} from './button-config.js';
import {
  canonicalLocale,
  firstStrongDirection,
  localeDirection,
} from './button-intl.js';
import {
  hasButtonIcon,
  registerButtonIcons,
  renderButtonStartGraphic,
} from './button-icons.js';
import {
  buttonContentStyles,
  buttonLiveRegion,
  formatButtonBadge,
  parseButtonShortcut,
  renderButtonAvatar,
  renderButtonKbd,
  renderButtonSvgSprite,
} from './button-content.js';
import {
  buttonStateStyles,
  isThenable,
  resolveButtonState,
  type WarButtonActivateEvent,
  type WarButtonStateSnapshot,
} from './button-state.js';
import {
  ButtonPressController,
  buttonPressStyles,
  type WarButtonIgnoredEvent,
  type WarButtonPressEvent,
  type WarButtonVetoEvent,
} from './button-press.js';
import {
  buttonRel,
  isButtonRouteActive,
  shouldRouteButtonClick,
} from './button-link.js';
import {
  BUTTON_CONTENT_ALIGNS,
  BUTTON_DENSITIES,
  BUTTON_HIT_AREA_POINTERS,
  BUTTON_ICON_ALIGNS,
  BUTTON_OVERFLOWS,
  BUTTON_RESPONSIVE_MODES,
  BUTTON_SELF_ALIGNS,
  BUTTON_SHAPES,
  BUTTON_SIZES,
  BUTTON_TEXT_ALIGNS,
  buildResponsiveCss,
  collectUnknownBreakpointKeys,
  findContainerAncestor,
  isBreakpointMap,
  isCustomSizeObject,
  normalizeCssLength,
  parseJsonAttr,
  parseLengthApproxPx,
  resolveBreakpointSeries,
  resolveHitAreaLength,
  type ResponsiveRuleInput,
  type WarButtonBreakpointKey,
  type WarButtonBreakpointMap,
  type WarButtonBreakpoints,
  type WarButtonContentAlign,
  type WarButtonCustomSize,
  type WarButtonDensity,
  type WarButtonHitArea,
  type WarButtonHitAreaPointer,
  type WarButtonIconAlign,
  type WarButtonNamedSize,
  type WarButtonOverflow,
  type WarButtonResponsiveMode,
  type WarButtonSelfAlign,
  type WarButtonShape,
  type WarButtonSize,
  type WarButtonStableWidth,
  type WarButtonTextAlign,
} from './button-layout.js';
import { applyPartClasses, type WarButtonClasses } from './button-parts.js';
import { buttonStyles } from './button-styles.js';
import {
  onButtonStringsChange,
  resolveButtonString,
  sanitizeBidi,
  type WarButtonLabels,
  type WarButtonStringKey,
  type WarButtonI18nProvider,
} from './button-strings.js';

const LOADING_LABELS = ['keep', 'hide', 'replace'] as const;
const VISUAL_VARIANTS = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
] as const;
const LEGACY_VARIANTS = ['primary', 'secondary', 'tertiary', 'danger'] as const;
const ALL_VARIANTS = [...VISUAL_VARIANTS, ...LEGACY_VARIANTS] as const;
const CONTRAST_MODES = ['auto', 'enforce', 'off'] as const;
const LINK_UNDERLINES = ['always', 'hover', 'none'] as const;
const ELEMENT_TAGS = ['button', 'a', 'div', 'span'] as const;
const BUTTON_THEMES = [
  'auto',
  'system',
  'light',
  'dark',
  'high-contrast',
] as const;
const COLOR_SCHEMES = ['light', 'dark', 'system'] as const;
const FORCED_STATES = ['rest', 'hover', 'active', 'focus', 'disabled'] as const;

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

let nextTooltipId = 0;

export interface WarButtonDevWarning {
  readonly code: string;
  readonly message: string;
  readonly prop: string;
  readonly value: string;
  readonly suggestion: string;
}

function isValidBuiltinIntent(
  value: string,
): value is (typeof BUILTIN_BUTTON_INTENTS)[number] {
  return (BUILTIN_BUTTON_INTENTS as readonly string[]).includes(value);
}

function resolveAncestorTheme(host: HTMLElement): 'light' | 'dark' | undefined {
  let node: HTMLElement | null = host.parentElement;
  while (node) {
    const warTheme = node.getAttribute('data-war-theme');
    if (warTheme === 'dark' || warTheme === 'light') return warTheme;
    const dataTheme = node.getAttribute('data-theme');
    if (dataTheme === 'dark' || dataTheme === 'light') return dataTheme;
    if (node.classList.contains('dark')) return 'dark';
    node = node.parentElement;
  }
  return undefined;
}

function resolveAncestorInverse(host: HTMLElement): boolean {
  let node: Element | null = host.parentElement;
  while (node) {
    if (node instanceof HTMLElement) {
      const dataInv = node.getAttribute('data-war-inverse');
      if (dataInv !== null) return dataInv !== 'false';
      const dataSurf = node.getAttribute('data-war-surface');
      if (dataSurf === 'inverse') return true;
      if (dataSurf === 'default') return false;
      if (node.tagName === 'WAR-CARD' && node.hasAttribute('inverse')) {
        return node.getAttribute('inverse') !== 'false';
      }
    }
    if (node.parentElement) {
      node = node.parentElement;
    } else {
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
  }
  return false;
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
 * @attr {boolean} preserve-width - Keeps the button's width while `loading` (default true); `preserve-width="false"` lets it resize. A long label is clipped with an ellipsis instead of growing the button.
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
export class WarButton extends WarElement {
  static readonly formAssociated = true;
  static development = false;

  /** Registers a named custom intent from a single base color. */
  static registerIntent(name: string, color: string): boolean {
    return registerIntent(name, color);
  }

  static override properties = {
    variant: { reflect: true },
    intent: { reflect: true },
    customColor: { attribute: 'custom-color', reflect: true },
    labelColor: { attribute: 'label-color', reflect: true },
    contrastMode: { attribute: 'contrast-mode', reflect: true },
    inverse: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    dashed: { type: Boolean, reflect: true },
    block: { type: Boolean, reflect: true },
    cta: { type: Boolean, reflect: true },
    attention: { type: Boolean, reflect: true },
    elevation: { type: Number, reflect: true },
    gradientFrom: { attribute: 'gradient-from', reflect: true },
    gradientTo: { attribute: 'gradient-to', reflect: true },
    gradientAngle: { type: Number, attribute: 'gradient-angle', reflect: true },
    underline: { reflect: true },
    as: { reflect: true },
    focusableWhenDisabled: {
      type: Boolean,
      attribute: 'focusable-when-disabled',
      reflect: true,
    },
    intentIcon: { type: Boolean, attribute: 'intent-icon', reflect: true },
    startIcon: { attribute: 'start-icon', reflect: true },
    theme: { reflect: true },
    colorScheme: { attribute: 'color-scheme', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    forcedState: { attribute: 'forced-state', reflect: true },
    size: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          const parsed = parseJsonAttr(value);
          return parsed !== undefined ? parsed : value;
        },
        toAttribute: (value: unknown) =>
          typeof value === 'string' ? value : null,
      },
    },
    density: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          const parsed = parseJsonAttr(value);
          return parsed !== undefined ? parsed : value;
        },
        toAttribute: (value: unknown) =>
          typeof value === 'string' ? value : null,
      },
    },
    shape: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          const parsed = parseJsonAttr(value);
          return parsed !== undefined ? parsed : value;
        },
        toAttribute: (value: unknown) =>
          typeof value === 'string' ? value : null,
      },
    },
    iconSize: { attribute: 'icon-size', reflect: true },
    fluid: { type: Boolean, reflect: true },
    selfAlign: { attribute: 'self-align', reflect: true },
    minWidth: { attribute: 'min-width', reflect: true },
    maxWidth: { attribute: 'max-width', reflect: true },
    overflow: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          const parsed = parseJsonAttr(value);
          return parsed !== undefined ? parsed : value;
        },
        toAttribute: (value: unknown) =>
          typeof value === 'string' ? value : null,
      },
    },
    truncateTooltip: {
      type: Boolean,
      attribute: 'truncate-tooltip',
      reflect: true,
    },
    maxLines: { type: Number, attribute: 'max-lines', reflect: true },
    iconAlign: { attribute: 'icon-align', reflect: true },
    textAlign: { attribute: 'text-align', reflect: true },
    contentAlign: {
      attribute: 'content-align',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          const parsed = parseJsonAttr(value);
          return parsed !== undefined ? parsed : value;
        },
        toAttribute: (value: unknown) =>
          typeof value === 'string' ? value : null,
      },
    },
    mirrorIconsInRtl: {
      type: Boolean,
      attribute: 'mirror-icons-in-rtl',
      reflect: true,
    },
    responsive: { reflect: true },
    containerName: { attribute: 'container-name', reflect: true },
    hitArea: { attribute: 'hit-area', reflect: true },
    hitAreaPointer: { attribute: 'hit-area-pointer', reflect: true },
    stableWidth: {
      attribute: 'stable-width',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          if (value === 'false') return false;
          if (value === '' || value === 'true') return true;
          if (value === 'lock') return 'lock';
          const parsed = parseJsonAttr(value);
          return Array.isArray(parsed) ? parsed : value;
        },
        toAttribute: (value: unknown) => {
          if (value === true) return '';
          if (value === 'lock') return 'lock';
          return null;
        },
      },
    },
    tone: { reflect: true },
    appearance: { reflect: true },
    fullWidth: {
      attribute: 'full-width',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null) return undefined;
          if (value === 'false') return false;
          if (value === '' || value === 'true') return true;
          const parsed = parseJsonAttr(value);
          return parsed !== undefined ? parsed : true;
        },
        toAttribute: (value: unknown) => (value === true ? '' : null),
      },
    },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    loading: { type: Boolean, reflect: true },
    labelWhileLoading: { attribute: 'label-while-loading' },
    loadingText: { attribute: 'loading-text' },
    preserveWidth: {
      attribute: 'preserve-width',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    lockedWidth: { state: true },
    lockedStableWidth: { state: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    label: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    download: { reflect: true },
    type: { reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    pressed: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    description: { reflect: true },
    icon: { reflect: true },
    iconPosition: { attribute: 'icon-position', reflect: true },
    iconStart: { attribute: 'icon-start', reflect: true },
    iconEnd: { attribute: 'icon-end', reflect: true },
    iconDecorative: {
      attribute: 'icon-decorative',
      converter: (value: string | null) => value !== 'false',
    },
    iconLabel: { attribute: 'icon-label' },
    iconClass: { attribute: 'icon-class' },
    iconSprite: { attribute: 'icon-sprite' },
    iconGap: { attribute: 'icon-gap' },
    iconMirror: { type: Boolean, attribute: 'icon-mirror' },
    iconStates: { type: Object, attribute: 'icon-states' },
    iconLoader: { attribute: false },
    iconPressed: { attribute: 'icon-pressed' },
    descriptionPlacement: {
      attribute: 'description-placement',
      reflect: true,
    },
    describeDescription: {
      attribute: 'describe-description',
      converter: (value: string | null) => value !== 'false',
    },
    shortcut: {},
    badge: { type: Number },
    badgeMax: { type: Number, attribute: 'badge-max' },
    badgeFormat: { attribute: 'badge-format' },
    badgeLabel: { attribute: 'badge-label' },
    badgePlacement: { attribute: 'badge-placement' },
    hideWhenZero: { type: Boolean, attribute: 'hide-when-zero' },
    locale: {},
    numberingSystem: { attribute: 'numbering-system' },
    autoDirFromLocale: { type: Boolean, attribute: 'auto-dir-from-locale' },
    isolateLabel: {
      attribute: 'isolate-label',
      converter: (value: string | null) => value !== 'false',
    },
    deferAction: { type: Boolean, attribute: 'defer-action' },
    testId: { attribute: 'test-id' },
    dot: {},
    dotLabel: { attribute: 'dot-label' },
    avatarSrc: { attribute: 'avatar-src' },
    avatarName: { attribute: 'avatar-name' },
    imageSrc: { attribute: 'image-src' },
    imageAlt: { attribute: 'image-alt' },
    caret: { type: Boolean, reflect: true },
    expanded: {
      converter: (value: string | null) =>
        value === null ? undefined : value !== 'false',
    },
    hasPopup: { attribute: 'has-popup' },
    labelLines: { type: Number, attribute: 'label-lines' },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    announceThrottleMs: { type: Number, attribute: 'announce-throttle-ms' },
    announcePoliteness: { attribute: 'announce-politeness' },
    renderContent: { attribute: false },
    avatarFailed: { state: true },
    toggleable: { type: Boolean, reflect: true },
    selected: { type: Boolean },
    controlled: { type: Boolean },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    spinnerPlacement: { attribute: 'spinner-placement' },
    spinnerDelay: { type: Number, attribute: 'spinner-delay' },
    spinnerMinDuration: { type: Number, attribute: 'spinner-min-duration' },
    autoLoading: {
      attribute: 'auto-loading',
      converter: (value: string | null) => value !== 'false',
    },
    pendingPolicy: { attribute: 'pending-policy' },
    motion: { reflect: true },
    focusFallback: { attribute: 'focus-fallback' },
    successText: { attribute: 'success-text' },
    labels: { attribute: false },
    classes: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    keepFocusRing: {
      type: Boolean,
      reflect: true,
      attribute: 'keep-focus-ring',
    },
    i18nProvider: { attribute: false },
    sanitizeBidi: { attribute: 'sanitize-bidi' },
    copyText: { attribute: 'copy-text' },
    announceLoaded: { type: Boolean, attribute: 'announce-loaded' },
    textOrientation: { attribute: 'text-orientation' },
    errorText: { attribute: 'error-text' },
    feedbackDuration: { type: Number, attribute: 'feedback-duration' },
    onActivate: { attribute: false },
    pending: { state: true },
    feedback: { state: true },
    feedbackText: { state: true },
    spinnerShown: { state: true },
    doubleClickGuard: { type: Number, attribute: 'double-click-guard' },
    throttleMs: { type: Number, attribute: 'throttle-ms' },
    debounceMs: { type: Number, attribute: 'debounce-ms' },
    longPressMs: { type: Number, attribute: 'long-press-ms' },
    holdToConfirmMs: { type: Number, attribute: 'hold-to-confirm-ms' },
    confirmTimeout: { type: Number, attribute: 'confirm-timeout' },
    touchSlop: { type: Number, attribute: 'touch-slop' },
    disarmOnBlur: { type: Boolean, attribute: 'disarm-on-blur' },
    ripple: { type: Boolean, attribute: 'ripple' },
    rippleMaxConcurrent: { type: Number, attribute: 'ripple-max-concurrent' },
    ripplePoolSize: { type: Number, attribute: 'ripple-pool-size' },
    perfMarks: { type: Boolean, attribute: 'perf-marks' },
    cooldownMs: { type: Number, attribute: 'cooldown-ms' },
    cooling: { state: true },
    haptic: { type: Boolean, attribute: 'haptic' },
    rearmOnReenter: { type: Boolean, attribute: 'rearm-on-reenter' },
    submitGuard: { type: Boolean, attribute: 'submit-guard' },
    allowKeyRepeat: { type: Boolean, attribute: 'allow-key-repeat' },
    debounceMode: { attribute: 'debounce-mode' },
    confirmMode: { attribute: 'confirm-mode' },
    confirmText: { attribute: 'confirm-text' },
    confirmMessage: { attribute: 'confirm-message' },
    cancelText: { attribute: 'cancel-text' },
    pressedClassName: { attribute: 'pressed-class' },
    propagation: { attribute: 'propagation' },
    onPressStart: { attribute: false },
    onPressUp: { attribute: false },
    onPressEnd: { attribute: false },
    onPressCancel: { attribute: false },
    onPressChange: { attribute: false },
    onLongPress: { attribute: false },
    onHoldProgress: { attribute: false },
    onHoldConfirm: { attribute: false },
    onHoldCancel: { attribute: false },
    onBeforeActivate: { attribute: false },
    onActivateIgnored: { attribute: false },
    onActivateVetoed: { attribute: false },
    onConfirmDisarm: { attribute: false },
    onSettled: { attribute: false },
    asChild: { type: Boolean, attribute: 'as-child', reflect: true },
    newTabIndicator: {
      type: Boolean,
      attribute: 'new-tab-indicator',
      reflect: true,
    },
    formNoValidate: {
      type: Boolean,
      attribute: 'formnovalidate',
      reflect: true,
    },
    pendingOnSubmit: {
      type: Boolean,
      attribute: 'pending-on-submit',
      reflect: true,
    },
    hrefLang: { attribute: 'hreflang' },
    ping: { attribute: 'ping' },
    referrerPolicy: { attribute: 'referrerpolicy' },
    external: { attribute: 'external' },
    newTabText: { attribute: 'new-tab-text' },
    currentHref: { attribute: 'current-href' },
    activeMatch: { attribute: 'active-match' },
    ariaCurrentValue: { attribute: 'current-value' },
    formAction: { attribute: 'formaction' },
    formMethod: { attribute: 'formmethod' },
    formEnctype: { attribute: 'formenctype' },
    formTarget: { attribute: 'formtarget' },
    navigate: { attribute: false },
    controlRef: { attribute: false },
    a11yWarnings: {
      attribute: 'a11y-warnings',
      converter: (value: string | null) => value !== 'false',
    },
    popupId: { attribute: 'controls' },
    onThemeChange: { attribute: false },
    disabledByForm: { state: true },
    hasStartSlot: { state: true },
    hasEndSlot: { state: true },
    slottedLabelText: { state: true },
    inheritedInverse: { state: true },
    prefersDarkScheme: { state: true },
    prefersReducedMotion: { state: true },
    tooltipOpen: { state: true },
    isLabelTruncated: { state: true },
    isMultiline: { state: true },
    resolvedDir: { state: true },
  };

  static override styles: CSSResultGroup = css`
    @layer war.base, war.components;
    @layer war.components {
      ${unsafeCSS(
        [
          WarElement.styles,
          toneStyles('button'),
          buttonStyles,
          buttonContentStyles,
          buttonStateStyles,
          buttonPressStyles,
        ]
          .flat(Infinity as 1)
          .map((sheet) => (sheet as CSSResult).cssText)
          .join('\n'),
      )}
    }
  `;

  static isHapticSupported(): boolean {
    return typeof globalThis.navigator?.vibrate === 'function';
  }

  declare variant:
    | 'solid'
    | 'tonal'
    | 'outlined'
    | 'ghost'
    | 'link'
    | 'elevated'
    | 'gradient'
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'danger'
    | undefined;
  declare intent: string | undefined;
  declare customColor: string | undefined;
  declare labelColor: string | undefined;
  declare contrastMode: 'auto' | 'enforce' | 'off';
  declare inverse: boolean | undefined;
  declare dashed: boolean;
  declare block: boolean;
  declare cta: boolean;
  declare attention: boolean;
  declare elevation: number;
  declare gradientFrom: string | undefined;
  declare gradientTo: string | undefined;
  declare gradientAngle: number;
  declare underline: 'always' | 'hover' | 'none';
  declare as: 'button' | 'a' | 'div' | 'span' | undefined;
  declare focusableWhenDisabled: boolean;
  declare intentIcon: boolean;
  declare startIcon: string | undefined;
  declare theme:
    'auto' | 'system' | 'light' | 'dark' | 'high-contrast' | undefined;
  declare colorScheme: 'light' | 'dark' | 'system' | undefined;
  declare forcedColors: boolean;
  declare forcedState:
    'rest' | 'hover' | 'active' | 'focus' | 'disabled' | undefined;
  declare size:
    | 'xs'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | WarButtonCustomSize
    | WarButtonBreakpointMap<
        'xs' | 'sm' | 'md' | 'lg' | 'xl' | WarButtonCustomSize
      >
    | undefined;
  declare density:
    | 'compact'
    | 'comfortable'
    | 'spacious'
    | WarButtonBreakpointMap<'compact' | 'comfortable' | 'spacious'>
    | undefined;
  declare shape:
    | 'default'
    | 'square'
    | 'rounded'
    | 'pill'
    | 'circle'
    | WarButtonBreakpointMap<
        'default' | 'square' | 'rounded' | 'pill' | 'circle'
      >
    | undefined;
  declare iconSize: string | number | undefined;
  declare fluid: boolean;
  declare selfAlign: 'stretch' | 'start' | 'center' | 'end' | undefined;
  declare minWidth: string | number | undefined;
  declare maxWidth: string | number | undefined;
  declare overflow:
    | 'visible'
    | 'ellipsis'
    | 'wrap'
    | 'clip'
    | WarButtonBreakpointMap<'visible' | 'ellipsis' | 'wrap' | 'clip'>
    | undefined;
  declare truncateTooltip: boolean;
  declare maxLines: number | undefined;
  declare iconAlign: 'center' | 'top';
  declare textAlign: 'start' | 'center' | 'end' | undefined;
  declare contentAlign:
    | 'start'
    | 'center'
    | 'end'
    | 'space-between'
    | WarButtonBreakpointMap<'start' | 'center' | 'end' | 'space-between'>
    | undefined;
  declare mirrorIconsInRtl: boolean;
  declare responsive: 'viewport' | 'container';
  declare containerName: string | undefined;
  declare hitArea: 'none' | 'aa' | 'aaa' | (string & {}) | number | undefined;
  declare hitAreaPointer: 'coarse' | 'always' | undefined;
  declare stableWidth: boolean | 'lock' | readonly string[] | undefined;
  /** Icon name or glyph placed according to `iconPosition`. */
  declare icon: string | undefined;
  declare iconPosition: 'start' | 'end' | undefined;
  /** Leading icon; wins over the `icon` shorthand. */
  declare iconStart: string | undefined;
  /** Trailing icon; wins over the `icon` shorthand. */
  declare iconEnd: string | undefined;
  declare iconDecorative: boolean;
  declare iconLabel: string | undefined;
  /** Icon font classes, rendered as a light DOM element so page CSS applies. */
  declare iconClass: string | undefined;
  /** SVG sprite reference, for example `/icons.svg#save`. */
  declare iconSprite: string | undefined;
  declare iconGap: string | undefined;
  declare iconMirror: boolean;
  /** Icons per state: `default`, `pressed`, `loading`, `success`, `error`. */
  declare iconStates: Record<string, string> | undefined;
  /** Fetches the SVG path data of an icon name that is not registered yet. */
  declare iconLoader: ((name: string) => Promise<string>) | undefined;
  private readonly iconRequests = new Set<string>();

  private awaitingIcon(name: string | undefined): boolean {
    return !!name && !!this.iconLoader && !hasButtonIcon(name);
  }

  private requestIcon(name: string | undefined): void {
    if (!name || !this.iconLoader || hasButtonIcon(name)) return;
    if (this.iconRequests.has(name)) return;
    this.iconRequests.add(name);
    this.iconLoader(name).then(
      (path) => {
        registerButtonIcons({ [name]: path });
        this.requestUpdate();
      },
      (error: unknown) => this.emit('icon-error', { name, error }),
    );
  }
  declare iconPressed: string | undefined;
  declare descriptionPlacement: 'below' | 'hidden' | undefined;
  declare describeDescription: boolean;
  /** Keyboard shortcut hint such as `Mod+S`. */
  declare shortcut: string | undefined;
  declare badge: number | undefined;
  declare badgeMax: number | undefined;
  declare badgeFormat: 'standard' | 'compact' | undefined;
  /** Accessible badge text; `{count}` is replaced with the exact count. */
  declare badgeLabel: string | undefined;
  declare badgePlacement: 'inline' | 'corner' | undefined;
  declare hideWhenZero: boolean;
  declare locale: string | undefined;
  /** Overrides the locale's digits in the badge, for example `arab`. */
  declare numberingSystem: string | undefined;
  /** Derives right-to-left from the script of `locale`. */
  declare autoDirFromLocale: boolean;
  /** Isolates the label's bidi run (default `true`). */
  declare isolateLabel: boolean;
  /** Runs `onActivate` only after the press has painted. */
  declare deferAction: boolean;
  /** Written as `data-testid` on the focusable element. */
  declare testId: string | undefined;
  private testIdName: string | undefined;
  private warnedLocale: string | undefined;
  declare dot: 'info' | 'success' | 'warning' | 'danger' | undefined;
  declare dotLabel: string | undefined;
  declare avatarSrc: string | undefined;
  declare avatarName: string | undefined;
  declare imageSrc: string | undefined;
  declare imageAlt: string | undefined;
  declare caret: boolean;
  declare expanded: boolean | undefined;
  declare hasPopup: 'menu' | 'listbox' | 'dialog' | 'tree' | 'grid' | undefined;
  declare labelLines: number | undefined;
  declare announceChanges: boolean;
  declare announceThrottleMs: number;
  declare announcePoliteness: 'polite' | 'assertive';
  /** Replaces the default content; receives the current button context. */
  declare renderContent:
    | ((context: {
        label: string;
        pressed: boolean | undefined;
        loading: boolean;
        disabled: boolean;
        badge: number | undefined;
      }) => unknown)
    | undefined;
  declare private avatarFailed: boolean;
  private classIcon?: HTMLElement;
  private announceTimer?: ReturnType<typeof setTimeout>;

  declare toggleable: boolean;
  /** Toggle state; kept in sync with `pressed`. */
  declare selected: boolean | undefined;
  /** When set, activation requests a change and the owner updates `selected`. */
  declare controlled: boolean;
  declare readOnly: boolean;
  declare disabledReason: string | undefined;
  declare spinnerPlacement: 'start' | 'end' | 'center' | 'replace' | undefined;
  declare spinnerDelay: number;
  declare spinnerMinDuration: number;
  declare autoLoading: boolean;
  declare pendingPolicy: 'ignore' | 'restart' | 'allow';
  declare motion: 'auto' | 'reduce' | undefined;
  declare focusFallback: string | undefined;
  private hadFocus = false;
  declare successText: string | undefined;
  /** Overrides individual catalogue strings; beats every provider. */
  declare labels: WarButtonLabels | undefined;
  /** Classes merged onto the internal parts. */
  declare classes: WarButtonClasses | undefined;
  /** Drops every library style; behaviour and ARIA stay. */
  declare unstyled: boolean;
  /** Keeps a focus ring while unstyled. */
  declare keepFocusRing: boolean;
  private appliedClasses?: WarButtonClasses;
  /** Provider for this button; beats scoped and global providers. */
  declare i18nProvider: WarButtonI18nProvider | undefined;
  /** Neutralises bidi controls in the slotted label. */
  declare sanitizeBidi: 'strip' | 'balance' | 'off';
  /** Text written to the clipboard on activation. */
  declare copyText: string | undefined;
  /** Announces the `loaded` string when loading ends. */
  declare announceLoaded: boolean;
  /** Orientation of glyphs in vertical writing modes. */
  declare textOrientation: 'mixed' | 'upright' | 'sideways' | undefined;
  private unsubscribeStrings?: () => void;
  declare errorText: string | ((error: unknown) => string) | undefined;
  /** Milliseconds before success or error resets; `0` persists. */
  declare feedbackDuration: number;
  /** Activation handler; returning a promise shows the loading state. */
  declare onActivate: ((event: WarButtonActivateEvent) => unknown) | undefined;
  declare private pending: boolean;
  declare private feedback: 'success' | 'error' | undefined;
  declare private feedbackText: string;
  declare private spinnerShown: boolean;
  private spinnerTimer?: ReturnType<typeof setTimeout>;
  private spinnerSince = 0;
  private feedbackTimer?: ReturnType<typeof setTimeout>;
  private activation?: AbortController;

  declare doubleClickGuard: number;
  declare throttleMs: number;
  declare debounceMs: number;
  declare longPressMs: number;
  declare holdToConfirmMs: number;
  declare confirmTimeout: number;
  declare touchSlop: number;
  declare disarmOnBlur: boolean;
  declare ripple: boolean;
  /** Cap on simultaneous ripples; the oldest is recycled first. */
  declare rippleMaxConcurrent: number;
  /** Spare ripple elements kept for reuse. */
  declare ripplePoolSize: number;
  /** Emits local User Timing marks for render and activation. */
  declare perfMarks: boolean;
  /** Milliseconds the button stays inert after an activation settles. */
  declare cooldownMs: number;
  declare private cooling: boolean;
  private cooldownTimer?: ReturnType<typeof setTimeout>;
  declare haptic: boolean;
  declare rearmOnReenter: boolean;
  /** Lets one successful, valid submission through until the form resets. */
  declare submitGuard: boolean;
  declare allowKeyRepeat: boolean;
  declare debounceMode: 'leading' | 'trailing' | 'both';
  declare confirmMode: 'two-step' | 'popover' | undefined;
  declare confirmText: string;
  declare confirmMessage: string;
  declare cancelText: string;
  declare pressedClassName: string | undefined;
  declare propagation: 'bubble' | 'stop';
  declare onPressStart?: (event: WarButtonPressEvent) => void;
  declare onPressUp?: (event: WarButtonPressEvent) => void;
  declare onPressEnd?: (event: WarButtonPressEvent) => void;
  declare onPressCancel?: (event: WarButtonPressEvent) => void;
  declare onPressChange?: (pressed: boolean) => void;
  declare onLongPress?: (event: WarButtonPressEvent) => void;
  declare onHoldProgress?: (progress: number) => void;
  declare onHoldConfirm?: () => void;
  declare onHoldCancel?: (progress: number) => void;
  declare onBeforeActivate?: (
    event: WarButtonPressEvent,
  ) => boolean | Promise<boolean> | void;
  declare onActivateIgnored?: (event: WarButtonIgnoredEvent) => void;
  declare onActivateVetoed?: (event: WarButtonVetoEvent) => void;
  declare onConfirmDisarm?: (reason: 'timeout' | 'escape' | 'blur') => void;
  /** Called when an activation promise settles; `error` is set on rejection. */
  declare onSettled?: (error?: unknown) => void;
  private readonly press_ = new ButtonPressController(this);
  private submitted = false;
  private guardedForm?: HTMLFormElement;
  private lastOutcome = false;
  private submitting = false;

  /** Applies button behaviour to the single light DOM child. */
  declare asChild: boolean;
  declare hrefLang: string | undefined;
  declare ping: string | undefined;
  declare referrerPolicy: string;
  declare external: 'auto' | 'true' | 'false' | undefined;
  declare newTabIndicator: boolean;
  declare newTabText: string;
  declare currentHref: string | undefined;
  declare activeMatch: 'exact' | 'prefix';
  declare ariaCurrentValue: 'page' | 'step' | 'location' | 'true';
  declare formAction: string | undefined;
  declare formMethod: 'get' | 'post' | 'dialog' | undefined;
  declare formEnctype: string | undefined;
  declare formTarget: string | undefined;
  declare formNoValidate: boolean;
  declare pendingOnSubmit: boolean;
  /** Client-side router hook used for plain primary clicks on links. */
  declare navigate: ((href: string) => void) | undefined;
  /** Receives the rendered element: a callback or `{ current }` object. */
  declare controlRef:
    | ((element: HTMLElement | null) => void)
    | { current: HTMLElement | null }
    | undefined;

  /** Set to false to silence accessible-name warnings. */
  declare a11yWarnings: boolean;
  /** Id of the popup this menu button opens. */
  declare popupId: string | undefined;
  declare onThemeChange?: (theme: {
    mode: 'auto' | 'system' | 'light' | 'dark' | 'high-contrast';
    resolved: 'light' | 'dark' | 'high-contrast';
  }) => void;
  private popup?: HTMLElement;
  private lastTheme = '';

  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare fullWidth: boolean | WarButtonBreakpointMap<boolean> | undefined;
  declare iconOnly: boolean;
  declare label: string;
  declare loading: boolean;
  declare labelWhileLoading: string | undefined;
  declare loadingText: string | undefined;
  declare preserveWidth: boolean;
  declare private lockedWidth: number | undefined;
  declare private lockedStableWidth: number | undefined;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare download: string | undefined;
  declare type: 'button' | 'submit' | 'reset';
  declare name: string;
  declare value: string;
  declare pressed: boolean | undefined;
  declare description: string | undefined;
  declare private disabledByForm: boolean;
  declare private hasStartSlot: boolean;
  declare private hasEndSlot: boolean;
  declare private slottedLabelText: string;
  declare private inheritedInverse: boolean;
  declare private prefersDarkScheme: boolean;
  declare private prefersReducedMotion: boolean;
  declare private tooltipOpen: boolean;
  declare private isLabelTruncated: boolean;
  declare private isMultiline: boolean;
  declare private resolvedDir: 'ltr' | 'rtl';

  onPressedChange?: (pressed: boolean) => void;
  onOverflowChange?: (truncated: boolean) => void;
  onContrastWarning?: (warning: WarButtonContrastWarning) => void;
  onDevWarning?: (warning: WarButtonDevWarning) => void;

  private ownsThemeAttr = false;
  private reflectingSizeAttr = false;
  private ancestorObserver?: MutationObserver;
  private labelResizeObserver?: ResizeObserver;
  private unsubscribeConfig?: () => void;
  private darkMediaQuery?: MediaQueryList;
  private motionMediaQuery?: MediaQueryList;
  private lastContrastSignature = '';
  private tooltipDismissed = false;
  private readonly tooltipId = `war-btn-tip-${++nextTooltipId}`;
  private readonly emittedWarnings = new Set<string>();
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  constructor() {
    super();
    this.contrastMode = 'auto';
    this.dashed = false;
    this.block = false;
    this.cta = false;
    this.attention = false;
    this.elevation = 1;
    this.gradientAngle = 135;
    this.underline = 'always';
    this.focusableWhenDisabled = false;
    this.intentIcon = false;
    this.forcedColors = false;
    this.fluid = false;
    this.truncateTooltip = false;
    this.iconAlign = 'center';
    this.mirrorIconsInRtl = false;
    this.responsive = 'viewport';
    this.iconOnly = false;
    this.label = '';
    this.loading = false;
    this.preserveWidth = true;
    this.disabled = false;
    this.softDisabled = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
    this.iconDecorative = true;
    this.iconMirror = false;
    this.describeDescription = true;
    this.hideWhenZero = false;
    this.caret = false;
    this.announceChanges = false;
    this.announceThrottleMs = 1000;
    this.announcePoliteness = 'polite';
    this.avatarFailed = false;
    this.toggleable = false;
    this.controlled = false;
    this.readOnly = false;
    this.spinnerDelay = 0;
    this.spinnerMinDuration = 0;
    this.autoLoading = true;
    this.pendingPolicy = 'ignore';
    this.feedbackDuration = 2000;
    this.pending = false;
    this.feedbackText = '';
    this.spinnerShown = false;
    this.doubleClickGuard = 0;
    this.throttleMs = 0;
    this.debounceMs = 0;
    this.debounceMode = 'trailing';
    this.longPressMs = 0;
    this.holdToConfirmMs = 0;
    this.confirmTimeout = 4000;
    this.touchSlop = 10;
    this.disarmOnBlur = true;
    this.ripple = false;
    this.rippleMaxConcurrent = 4;
    this.ripplePoolSize = 4;
    this.perfMarks = false;
    this.cooldownMs = 0;
    this.cooling = false;
    this.haptic = false;
    this.rearmOnReenter = false;
    this.submitGuard = false;
    this.allowKeyRepeat = false;
    this.confirmText = 'Confirm?';
    this.confirmMessage = 'Are you sure?';
    this.cancelText = 'Cancel';
    this.propagation = 'bubble';
    for (const type of [
      'pointerdown',
      'pointerup',
      'click',
      'keydown',
      'keyup',
    ])
      this.addEventListener(type, (event) => {
        if (this.propagation === 'stop') event.stopPropagation();
      });
    this.asChild = false;
    this.newTabIndicator = false;
    this.newTabText = 'opens in a new tab';
    this.activeMatch = 'exact';
    this.ariaCurrentValue = 'page';
    this.formNoValidate = false;
    this.pendingOnSubmit = false;
    this.addEventListener('click', (event) => {
      if (this.asChild && event.target === this.firstElementChild)
        this.handleClick(event);
    });
    this.a11yWarnings = true;
    this.disabledByForm = false;
    this.hasStartSlot = false;
    this.hasEndSlot = false;
    this.slottedLabelText = '';
    this.inheritedInverse = false;
    this.prefersDarkScheme = false;
    this.prefersReducedMotion = false;
    this.tooltipOpen = false;
    this.isLabelTruncated = false;
    this.isMultiline = false;
    this.resolvedDir = 'ltr';
    this.autoDirFromLocale = false;
    this.isolateLabel = true;
    this.sanitizeBidi = 'off';
    this.unstyled = false;
    this.keepFocusRing = false;
    this.announceLoaded = false;
    this.deferAction = false;
  }

  /** Resolved visual variant after legacy mapping, appearance fallback, and validation. */
  get resolvedVariant(): WarButtonVisualVariant {
    if (this.variant !== undefined) {
      if ((VISUAL_VARIANTS as readonly string[]).includes(this.variant)) {
        return this.variant as WarButtonVisualVariant;
      }
      if (this.variant === 'tertiary') {
        return this.appearance === 'soft' ? 'tonal' : 'outlined';
      }
      if (
        this.variant === 'primary' ||
        this.variant === 'secondary' ||
        this.variant === 'danger'
      ) {
        if (this.appearance === 'outlined') return 'outlined';
        if (this.appearance === 'soft') return 'tonal';
        return 'solid';
      }
    }
    if (this.appearance === 'outlined') return 'outlined';
    if (this.appearance === 'soft') return 'tonal';
    return 'solid';
  }

  /** Resolved semantic intent after custom registration, legacy tone/variant mapping, and fallback. */
  get resolvedIntent(): string {
    if (this.intent !== undefined) {
      if (isValidBuiltinIntent(this.intent)) return this.intent;
      if (getRegisteredIntent(this.intent) !== undefined) return this.intent;
      if (this.intent === 'custom') {
        return parseButtonColor(this.customColor) ? 'custom' : 'neutral';
      }
      return 'primary';
    }
    if (this.tone !== undefined && isValidBuiltinIntent(this.tone)) {
      return this.tone;
    }
    if (this.variant === 'secondary') return 'secondary';
    if (this.variant === 'danger') return 'danger';
    return 'primary';
  }

  get form(): HTMLFormElement | null {
    if (this.internals) return this.internals.form;
    const id = this.getAttribute('form');
    const owner = id
      ? this.ownerDocument.getElementById(id)
      : this.closest('form');
    return owner instanceof HTMLFormElement ? owner : null;
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  override click(): void {
    this.control?.click();
  }

  /** The element that carries the button semantics. */
  get control(): HTMLElement | null {
    const child = this.asChild ? this.firstElementChild : null;
    return (
      (child as HTMLElement | null) ??
      this.renderRoot.querySelector<HTMLElement>('[part=base]')
    );
  }

  private assignControlRef(element: HTMLElement | null): void {
    if (typeof this.controlRef === 'function') this.controlRef(element);
    else if (this.controlRef) this.controlRef.current = element;
  }

  private syncChild(): void {
    const child = this.asChild ? this.firstElementChild : null;
    if (!child) return;
    child.classList.add(...this.classList);
    if (!child.matches('a[href],button')) {
      child.setAttribute('role', child.getAttribute('role') ?? 'button');
      child.setAttribute('tabindex', child.getAttribute('tabindex') ?? '0');
    }
    child.toggleAttribute('data-war-button', true);
    if (this.blocked) child.setAttribute('aria-disabled', 'true');
    else child.removeAttribute('aria-disabled');
  }

  private checkMisuse(): void {
    const rules: [boolean, string, string, string][] = [
      [
        this.download !== undefined && !this.href,
        'download-without-href',
        'download',
        'download requires href; a <button> is rendered instead.',
      ],
      [
        Boolean(this.href) && this.type !== 'button',
        'link-with-type',
        'type',
        'type has no effect on a link.',
      ],
      [
        this.target !== undefined && !this.href,
        'target-without-href',
        'target',
        'target requires href.',
      ],
      [
        Boolean(this.href) && Boolean(this.formAction || this.formMethod),
        'form-override-on-link',
        'formAction',
        'form overrides have no effect on a link.',
      ],
      [
        this.asChild && this.children.length !== 1,
        'as-child-single-element',
        'asChild',
        'as-child expects exactly one element child.',
      ],
    ];
    for (const [broken, code, prop, text] of rules)
      if (broken)
        this.emitDevWarningOnce(code, {
          code,
          prop,
          value: '',
          suggestion: prop,
          message: `${text} (${code}) https://ui.warlockcode.com/components/button#${code}`,
        });
  }

  override connectedCallback(): void {
    if (this.perfMarks) performance.mark('war-btn:mount');
    this.addEventListener('focusin', this.trackFocus);
    this.addEventListener('focusout', this.trackFocus);
    super.connectedCallback();
    this.unsubscribeStrings = onButtonStringsChange(() => this.requestUpdate());
    intentRegistryChanges.addEventListener('change', this.onIntentRegistered);
    this.unsubscribeConfig = watchButtonConfig(this.ownerDocument, () => {
      this.requestUpdate();
    });
    this.syncEnvironmentListeners();
    this.inheritedInverse = resolveAncestorInverse(this);
    this.syncHostTheme();
    this.syncDirection();
    this.watchFonts();
  }

  private readonly trackFocus = (event: Event): void => {
    this.hadFocus = event.type === 'focusin';
  };

  private moveFocusToFallback(): void {
    if (!this.focusFallback || !this.hadFocus) return;
    this.hadFocus = false;
    this.ownerDocument.getElementById(this.focusFallback)?.focus();
  }

  override disconnectedCallback(): void {
    const root = this.ownerDocument;
    const id = this.hadFocus ? this.focusFallback : undefined;
    this.hadFocus = false;
    if (id) queueMicrotask(() => root.getElementById(id)?.focus());
    intentRegistryChanges.removeEventListener(
      'change',
      this.onIntentRegistered,
    );
    this.unsubscribeStrings?.();
    this.unsubscribeStrings = undefined;
    this.unsubscribeConfig?.();
    this.unsubscribeConfig = undefined;
    this.ancestorObserver?.disconnect();
    this.ancestorObserver = undefined;
    this.labelResizeObserver?.disconnect();
    this.labelResizeObserver = undefined;
    this.darkMediaQuery?.removeEventListener?.(
      'change',
      this.onColorSchemeMedia,
    );
    this.darkMediaQuery = undefined;
    this.motionMediaQuery?.removeEventListener?.('change', this.onMotionMedia);
    this.motionMediaQuery = undefined;
    this.clearTimers();
    clearTimeout(this.cooldownTimer);
    this.cooldownTimer = undefined;
    this.cooling = false;
    this.activation?.abort();
    this.activation = undefined;
    this.pending = false;
    this.press_.dispose();
    this.popup?.removeEventListener('keydown', this.onPopupKeydown);
    this.popup = undefined;
    this.assignControlRef(null);
    this.watchForm(undefined);
    clearTimeout(this.announceTimer);
    this.announceTimer = undefined;
    super.disconnectedCallback();
  }

  private readonly onIntentRegistered = (): void => {
    this.requestUpdate();
  };

  private readonly onColorSchemeMedia = (event: MediaQueryListEvent): void => {
    this.prefersDarkScheme = event.matches;
    this.syncHostTheme();
  };

  private readonly onMotionMedia = (event: MediaQueryListEvent): void => {
    this.prefersReducedMotion = event.matches;
    this.syncHostTheme();
  };

  private watchFonts(): void {
    const fonts = this.ownerDocument.fonts;
    if (!fonts || typeof fonts.ready?.then !== 'function') return;
    void fonts.ready.then(() => {
      if (!this.isConnected) return;
      if (this.stableWidth === true || this.stableWidth === 'lock') {
        this.lockedStableWidth = undefined;
        this.requestUpdate();
      }
      this.measureLabelOverflow();
    });
  }

  private syncDirection(): void {
    let dir: 'ltr' | 'rtl' = this.direction;
    const ownAttr = this.getAttribute('dir')?.trim().toLowerCase();
    const locale = canonicalLocale(this.locale);
    if (ownAttr === 'rtl' || ownAttr === 'ltr') {
      dir = ownAttr;
    } else if (ownAttr === 'auto') {
      dir = firstStrongDirection(
        this.label.trim() || this.textContent?.trim() || '',
      );
    } else if (this.autoDirFromLocale && locale) {
      dir = localeDirection(locale);
    } else {
      const root = this.getRootNode();
      let node: Element | null =
        this.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
      while (node) {
        const attr = node.getAttribute('dir')?.trim().toLowerCase();
        if (attr === 'rtl' || attr === 'ltr') {
          dir = attr;
          break;
        }
        if (node.parentElement) {
          node = node.parentElement;
        } else {
          const nextRoot = node.getRootNode();
          node = nextRoot instanceof ShadowRoot ? nextRoot.host : null;
        }
      }
    }
    if (dir !== this.resolvedDir) {
      this.resolvedDir = dir;
      if (this.hasUpdated) this.emit('direction-change', { dir });
    }
  }

  /** `locale` when valid, otherwise the inherited `lang`. */
  get resolvedLocale(): string | undefined {
    return canonicalLocale(this.locale) ?? this.contextLocale;
  }

  private get contextLocale(): string | undefined {
    return canonicalLocale(
      this.parentElement?.closest('[lang]')?.getAttribute('lang') ??
        (this.getAttribute('lang') || undefined),
    );
  }

  private syncLocale(previous: string | undefined): void {
    if (
      this.locale &&
      !canonicalLocale(this.locale) &&
      this.warnedLocale !== this.locale
    ) {
      this.warnedLocale = this.locale;
      devWarn('war-button', `Invalid locale "${this.locale}".`, true);
    }
    if (this.hasUpdated && previous !== this.locale)
      this.emit('locale-change', { locale: this.resolvedLocale });
  }

  private syncTestId(): void {
    const name =
      resolveButtonProviderConfig(this).testIdAttribute ?? 'data-testid';
    const root = this.shadowRoot;
    if (!root) return;
    for (const [selector, suffix] of [
      ['[part="base"]', ''],
      ['[part="icon"]', '-icon'],
      ['[part="spinner"]', '-spinner'],
      ['[part="label"]', '-label'],
    ] as const) {
      const node = root.querySelector(selector);
      if (this.testIdName) node?.removeAttribute(this.testIdName);
      if (this.testId) node?.setAttribute(name, `${this.testId}${suffix}`);
    }
    this.testIdName = this.testId ? name : undefined;
  }

  private syncEnvironmentListeners(): void {
    const view = this.ownerDocument.defaultView;
    if (view?.matchMedia) {
      this.darkMediaQuery = view.matchMedia('(prefers-color-scheme: dark)');
      this.prefersDarkScheme = Boolean(this.darkMediaQuery?.matches);
      this.darkMediaQuery?.addEventListener?.(
        'change',
        this.onColorSchemeMedia,
      );

      this.motionMediaQuery = view.matchMedia(
        '(prefers-reduced-motion: reduce)',
      );
      this.prefersReducedMotion = Boolean(this.motionMediaQuery?.matches);
      this.motionMediaQuery?.addEventListener?.('change', this.onMotionMedia);
    }

    if (typeof ResizeObserver !== 'undefined' && !this.labelResizeObserver) {
      this.labelResizeObserver = new ResizeObserver(() => {
        this.measureLabelOverflow();
      });
      this.labelResizeObserver.observe(this);
    }

    if (typeof MutationObserver !== 'undefined') {
      this.ancestorObserver = new MutationObserver(() => {
        const nextInverse = resolveAncestorInverse(this);
        if (nextInverse !== this.inheritedInverse) {
          this.inheritedInverse = nextInverse;
        }
        this.syncHostTheme();
        this.syncDirection();
      });
      const attrFilter = [
        'data-war-inverse',
        'data-war-surface',
        'inverse',
        'data-war-theme',
        'data-theme',
        'class',
        'dir',
      ];
      this.ancestorObserver.observe(this, {
        attributes: true,
        attributeFilter: attrFilter,
      });
      let node: HTMLElement | null = this.parentElement;
      while (node) {
        this.ancestorObserver.observe(node, {
          attributes: true,
          attributeFilter: attrFilter,
        });
        node = node.parentElement;
      }
    }
  }

  private get effectiveDark(): boolean {
    if (this.theme === 'system') return this.prefersDarkScheme;
    if (this.theme === 'dark') return true;
    if (this.theme === 'light' || this.theme === 'high-contrast') return false;
    if (this.colorScheme === 'dark') return true;
    if (this.colorScheme === 'light') return false;
    const ancestor = resolveAncestorTheme(this);
    if (ancestor === 'dark') return true;
    if (ancestor === 'light') return false;
    return this.prefersDarkScheme;
  }

  private syncHostTheme(): void {
    const mode = enumOr(this.theme, BUTTON_THEMES, 'auto');
    const theme =
      mode === 'system' ? (this.prefersDarkScheme ? 'dark' : 'light') : mode;
    const scheme = enumOr(this.colorScheme, COLOR_SCHEMES, 'system');
    let explicit: 'light' | 'dark' | 'high-contrast' | undefined;
    if (theme !== 'auto') {
      explicit = theme;
    } else if (scheme !== 'system') {
      explicit = scheme;
    }
    // An ancestor theme is only reflected in data-resolved-scheme: mirroring it
    // as data-war-theme would re-declare the tokens on the host and discard the
    // app's own --war-* overrides.

    if (explicit) {
      if (this.getAttribute('data-war-theme') !== explicit) {
        this.setAttribute('data-war-theme', explicit);
      }
      this.ownsThemeAttr = true;
    } else if (this.ownsThemeAttr) {
      this.removeAttribute('data-war-theme');
      this.ownsThemeAttr = false;
    }

    const resolvedScheme = this.effectiveDark ? 'dark' : 'light';
    if (this.getAttribute('data-resolved-scheme') !== resolvedScheme) {
      this.setAttribute('data-resolved-scheme', resolvedScheme);
    }

    const resolved =
      explicit === 'high-contrast' ? explicit : (resolvedScheme as 'dark');
    if (this.lastTheme && this.lastTheme !== `${mode}:${resolved}`) {
      this.onThemeChange?.({ mode, resolved });
      this.emit('theme-change', { mode, resolved });
    }
    this.lastTheme = `${mode}:${resolved}`;

    if (this.prefersReducedMotion || WarUITestMode.instantTransitions) {
      this.setAttribute('data-reduced-motion', '');
    } else {
      this.removeAttribute('data-reduced-motion');
    }
  }

  private emitDevWarning(warning: WarButtonDevWarning): void {
    if (!(WarButton.development || isDevMode())) return;
    devWarn('war-button', warning.message, true);
    this.onDevWarning?.(warning);
    this.emit('button-dev-warning', warning);
  }

  private emitDevWarningOnce(
    signature: string,
    warning: WarButtonDevWarning,
  ): void {
    if (!(WarButton.development || isDevMode())) return;
    if (this.emittedWarnings.has(signature)) return;
    this.emittedWarnings.add(signature);
    this.emitDevWarning(warning);
  }

  private emitContrastWarning(
    warning: WarButtonContrastWarning,
    mode: ButtonContrastMode,
  ): void {
    const signature = `${warning.variant}:${warning.intent}:${warning.foreground}:${warning.background}:${warning.ratio}:${mode}`;
    if (signature === this.lastContrastSignature) return;
    this.lastContrastSignature = signature;
    if (mode === 'off') {
      if (WarButton.development || isDevMode()) {
        devWarn(
          'war-button',
          `contrast ratio ${warning.ratio}:1 is below ${warning.required}:1 for ${warning.tokens.join(', ')}.`,
          true,
        );
        this.onContrastWarning?.(warning);
        this.emit('button-contrast-warning', warning);
      }
      return;
    }
    devWarn(
      'war-button',
      `contrast ratio ${warning.ratio}:1 is below ${warning.required}:1 for ${warning.tokens.join(', ')}.`,
      WarButton.development || isDevMode(),
    );
    this.onContrastWarning?.(warning);
    this.emit('button-contrast-warning', warning);
  }

  private get loadingMode(): 'keep' | 'hide' | 'replace' {
    return this.busy
      ? enumOr(this.labelWhileLoading, LOADING_LABELS, 'keep')
      : 'keep';
  }

  private normalizeNamedOrCustomSize(
    value: unknown,
  ): WarButtonNamedSize | WarButtonCustomSize | undefined {
    if (typeof value === 'string') {
      return (BUTTON_SIZES as readonly string[]).includes(value)
        ? (value as WarButtonNamedSize)
        : undefined;
    }
    if (isCustomSizeObject(value)) return value;
    return undefined;
  }

  private syncHostAttr(
    name: string,
    value: string | boolean | undefined,
  ): void {
    if (value === true) {
      if (!this.hasAttribute(name)) this.setAttribute(name, '');
    } else if (typeof value === 'string' && value !== '') {
      if (this.getAttribute(name) !== value) this.setAttribute(name, value);
    } else if (this.hasAttribute(name)) {
      this.removeAttribute(name);
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('toggleable') && this.toggleable)
      this.pressed ??= this.selected ?? false;
    if (changed.has('selected') && this.selected !== undefined)
      this.pressed = this.selected;
    if (changed.has('loading') && (this.hasUpdated || this.loading)) {
      const to = this.loading ? 'loading' : 'idle';
      if (!this.announceState(to, 'prop'))
        this.loading = Boolean(changed.get('loading'));
      else if (this.loading) this.clearFeedback();
    }
    if (
      changed.has('loading') ||
      (changed as Map<PropertyKey, unknown>).has('pending')
    )
      this.syncSpinner();
    if (changed.has('avatarSrc')) this.avatarFailed = false;
    if (changed.has('iconClass')) this.syncClassIcon();
    if (
      this.hasUpdated &&
      this.announceChanges &&
      (changed.has('badge') || changed.has('dot') || changed.has('dotLabel'))
    )
      this.scheduleAnnouncement();
    if (
      changed.has('loading') ||
      (changed as Map<PropertyKey, unknown>).has('pending') ||
      changed.has('preserveWidth')
    ) {
      if (!this.busy || !this.preserveWidth) this.lockedWidth = undefined;
      else if (this.lockedWidth === undefined && this.hasUpdated) {
        const width = this.renderRoot
          .querySelector('[part=base]')
          ?.getBoundingClientRect().width;
        if (width) this.lockedWidth = width;
      }
    }

    if (
      changed.has('size') ||
      changed.has('density') ||
      changed.has('shape') ||
      changed.has('iconSize') ||
      changed.has('stableWidth')
    ) {
      this.lockedStableWidth = undefined;
    }

    if (changed.has('size') && this.size !== undefined) {
      if (typeof this.size === 'string') {
        if (!(BUTTON_SIZES as readonly string[]).includes(this.size)) {
          const raw = this.size;
          const suggestion = closestOption(raw, BUTTON_SIZES) ?? 'md';
          this.size = 'md';
          this.emitDevWarning({
            code: 'invalid-size',
            prop: 'size',
            value: raw,
            suggestion,
            message: `unknown size "${raw}", falling back to "md". Did you mean "${suggestion}"?`,
          });
        }
      } else if (isCustomSizeObject(this.size)) {
        for (const [key, rawVal] of Object.entries(this.size)) {
          if (rawVal !== undefined && normalizeCssLength(rawVal).isNegative) {
            this.emitDevWarningOnce(`neg-size:${key}:${String(rawVal)}`, {
              code: 'negative-size-value',
              prop: `size.${key}`,
              value: String(rawVal),
              suggestion: 'positive CSS length',
              message: `negative value "${String(rawVal)}" for size.${key} is invalid and will be ignored.`,
            });
          }
        }
      } else if (isBreakpointMap(this.size)) {
        const unknownKeys = collectUnknownBreakpointKeys(this.size);
        for (const key of unknownKeys) {
          this.emitDevWarningOnce(`bp:size:${key}`, {
            code: 'invalid-breakpoint-key',
            prop: 'size',
            value: key,
            suggestion: 'base | sm | md | lg | xl',
            message: `unknown breakpoint key "${key}" in size map; expected base, sm, md, lg, or xl.`,
          });
        }
      } else {
        const raw = String(this.size);
        this.size = 'md';
        this.emitDevWarning({
          code: 'invalid-size',
          prop: 'size',
          value: raw,
          suggestion: 'md',
          message: `invalid size value "${raw}", falling back to "md".`,
        });
      }
    }

    if (changed.has('density') && this.density !== undefined) {
      if (typeof this.density === 'string') {
        if (!(BUTTON_DENSITIES as readonly string[]).includes(this.density)) {
          const raw = this.density;
          const suggestion =
            closestOption(raw, BUTTON_DENSITIES) ?? 'comfortable';
          this.density = 'comfortable';
          this.emitDevWarning({
            code: 'invalid-density',
            prop: 'density',
            value: raw,
            suggestion,
            message: `unknown density "${raw}", falling back to "comfortable".`,
          });
        }
      } else if (isBreakpointMap(this.density)) {
        for (const key of collectUnknownBreakpointKeys(this.density)) {
          this.emitDevWarningOnce(`bp:density:${key}`, {
            code: 'invalid-breakpoint-key',
            prop: 'density',
            value: key,
            suggestion: 'base | sm | md | lg | xl',
            message: `unknown breakpoint key "${key}" in density map.`,
          });
        }
      }
    }

    if (changed.has('shape') && this.shape !== undefined) {
      if (typeof this.shape === 'string') {
        if (!(BUTTON_SHAPES as readonly string[]).includes(this.shape)) {
          const raw = this.shape;
          const suggestion = closestOption(raw, BUTTON_SHAPES) ?? 'default';
          this.shape = 'default';
          this.emitDevWarning({
            code: 'invalid-shape',
            prop: 'shape',
            value: raw,
            suggestion,
            message: `unknown shape "${raw}", falling back to "default".`,
          });
        }
      } else if (isBreakpointMap(this.shape)) {
        for (const key of collectUnknownBreakpointKeys(this.shape)) {
          this.emitDevWarningOnce(`bp:shape:${key}`, {
            code: 'invalid-breakpoint-key',
            prop: 'shape',
            value: key,
            suggestion: 'base | sm | md | lg | xl',
            message: `unknown breakpoint key "${key}" in shape map.`,
          });
        }
      }
    }

    if (changed.has('contentAlign') && this.contentAlign !== undefined) {
      if (typeof this.contentAlign === 'string') {
        if (
          !(BUTTON_CONTENT_ALIGNS as readonly string[]).includes(
            this.contentAlign,
          )
        ) {
          const raw = this.contentAlign;
          this.contentAlign = 'center';
          this.emitDevWarning({
            code: 'invalid-content-align',
            prop: 'contentAlign',
            value: raw,
            suggestion: 'center',
            message: `unknown contentAlign "${raw}", falling back to "center".`,
          });
        }
      } else if (isBreakpointMap(this.contentAlign)) {
        for (const key of collectUnknownBreakpointKeys(this.contentAlign)) {
          this.emitDevWarningOnce(`bp:contentAlign:${key}`, {
            code: 'invalid-breakpoint-key',
            prop: 'contentAlign',
            value: key,
            suggestion: 'base | sm | md | lg | xl',
            message: `unknown breakpoint key "${key}" in contentAlign map.`,
          });
        }
      }
    }

    if (changed.has('overflow') && this.overflow !== undefined) {
      if (typeof this.overflow === 'string') {
        if (!(BUTTON_OVERFLOWS as readonly string[]).includes(this.overflow)) {
          const raw = this.overflow;
          this.overflow = 'visible';
          this.emitDevWarning({
            code: 'invalid-overflow',
            prop: 'overflow',
            value: raw,
            suggestion: 'visible',
            message: `unknown overflow "${raw}", falling back to "visible".`,
          });
        }
      } else if (isBreakpointMap(this.overflow)) {
        for (const key of collectUnknownBreakpointKeys(this.overflow)) {
          this.emitDevWarningOnce(`bp:overflow:${key}`, {
            code: 'invalid-breakpoint-key',
            prop: 'overflow',
            value: key,
            suggestion: 'base | sm | md | lg | xl',
            message: `unknown breakpoint key "${key}" in overflow map.`,
          });
        }
      }
    }

    if (changed.has('selfAlign') && this.selfAlign !== undefined) {
      this.selfAlign = enumOr(this.selfAlign, BUTTON_SELF_ALIGNS, undefined);
    }
    if (changed.has('iconAlign')) {
      this.iconAlign = enumOr(this.iconAlign, BUTTON_ICON_ALIGNS, 'center');
    }
    if (changed.has('textAlign') && this.textAlign !== undefined) {
      this.textAlign = enumOr(this.textAlign, BUTTON_TEXT_ALIGNS, undefined);
    }
    if (changed.has('responsive')) {
      this.responsive = enumOr(
        this.responsive,
        BUTTON_RESPONSIVE_MODES,
        'viewport',
      );
    }
    if (changed.has('hitAreaPointer') && this.hitAreaPointer !== undefined) {
      this.hitAreaPointer = enumOr(
        this.hitAreaPointer,
        BUTTON_HIT_AREA_POINTERS,
        'always',
      );
    }

    if (changed.has('minWidth') || changed.has('maxWidth')) {
      const minPx = parseLengthApproxPx(this.minWidth);
      const maxPx = parseLengthApproxPx(this.maxWidth);
      if (minPx !== undefined && maxPx !== undefined && minPx > maxPx) {
        this.emitDevWarningOnce(`min-max:${minPx}:${maxPx}`, {
          code: 'min-exceeds-max',
          prop: 'minWidth',
          value: String(this.minWidth),
          suggestion: String(this.maxWidth),
          message: `minWidth (${String(this.minWidth)}) exceeds maxWidth (${String(this.maxWidth)}); minWidth takes precedence.`,
        });
      }
    }

    if (changed.has('tone') && this.tone !== undefined) {
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    }
    if (changed.has('appearance') && this.appearance !== undefined) {
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    }
    if (changed.has('contrastMode')) {
      this.contrastMode = enumOr(this.contrastMode, CONTRAST_MODES, 'auto');
    }
    if (changed.has('underline')) {
      this.underline = enumOr(this.underline, LINK_UNDERLINES, 'always');
    }
    if (changed.has('as') && this.as !== undefined) {
      this.as = enumOr(this.as, ELEMENT_TAGS, undefined);
    }
    if (changed.has('forcedState') && this.forcedState !== undefined) {
      this.forcedState = enumOr(this.forcedState, FORCED_STATES, undefined);
    }
    if (changed.has('elevation')) {
      this.elevation = Math.round(clamp(this.elevation, 0, 3, 1));
    }
    if (changed.has('gradientAngle')) {
      this.gradientAngle = clamp(this.gradientAngle, -360, 360, 135);
    }

    if (changed.has('variant') && this.variant !== undefined) {
      const raw = String(this.variant);
      if (!(ALL_VARIANTS as readonly string[]).includes(raw)) {
        const suggestion = closestOption(raw, ALL_VARIANTS) ?? 'solid';
        this.emitDevWarning({
          code: 'invalid-variant',
          prop: 'variant',
          value: raw,
          suggestion,
          message: `unknown variant "${raw}", falling back to "solid". Did you mean "${suggestion}"?`,
        });
      }
    }

    if (changed.has('intent') && this.intent !== undefined) {
      const raw = String(this.intent);
      const valid =
        isValidBuiltinIntent(raw) ||
        raw === 'custom' ||
        getRegisteredIntent(raw) !== undefined;
      if (!valid) {
        const suggestion =
          closestOption(raw, BUILTIN_BUTTON_INTENTS) ?? 'primary';
        this.emitDevWarning({
          code: 'invalid-intent',
          prop: 'intent',
          value: raw,
          suggestion,
          message: `unknown intent "${raw}", falling back to "primary". Did you mean "${suggestion}"?`,
        });
      }
    }

    if (
      (changed.has('intent') || changed.has('customColor')) &&
      this.intent === 'custom' &&
      !parseButtonColor(this.customColor)
    ) {
      this.emitDevWarning({
        code: 'missing-custom-color',
        prop: 'customColor',
        value: String(this.customColor ?? ''),
        suggestion: 'neutral',
        message:
          'intent="custom" requires a valid custom-color; falling back to "neutral".',
      });
    }

    const variant = this.resolvedVariant;
    if (
      (changed.has('dashed') ||
        changed.has('variant') ||
        changed.has('appearance')) &&
      this.dashed &&
      variant === 'solid'
    ) {
      this.emitDevWarning({
        code: 'dashed-with-solid',
        prop: 'dashed',
        value: 'solid',
        suggestion: 'outlined',
        message:
          'dashed cannot be combined with variant="solid" and will be ignored; use variant="outlined" or "ghost".',
      });
    }

    if (
      (changed.has('cta') ||
        changed.has('variant') ||
        changed.has('appearance')) &&
      this.cta &&
      variant === 'link'
    ) {
      this.emitDevWarning({
        code: 'cta-with-link',
        prop: 'cta',
        value: 'link',
        suggestion: 'solid',
        message:
          'cta cannot be combined with variant="link" and will be ignored; use variant="solid" or "gradient".',
      });
    }

    if (
      changed.has('gradientFrom') &&
      this.gradientFrom &&
      !parseButtonColor(this.gradientFrom)
    ) {
      this.emitDevWarning({
        code: 'invalid-gradient-from',
        prop: 'gradientFrom',
        value: this.gradientFrom,
        suggestion: '',
        message: `invalid gradient-from color "${this.gradientFrom}", falling back to the intent default.`,
      });
    }

    if (
      changed.has('gradientTo') &&
      this.gradientTo &&
      !parseButtonColor(this.gradientTo)
    ) {
      this.emitDevWarning({
        code: 'invalid-gradient-to',
        prop: 'gradientTo',
        value: this.gradientTo,
        suggestion: '',
        message: `invalid gradient-to color "${this.gradientTo}", falling back to the intent default.`,
      });
    }

    if (changed.has('theme') || changed.has('colorScheme')) {
      this.syncHostTheme();
    }
  }

  private measureLabelOverflow(): void {
    const labelEl = this.renderRoot.querySelector<HTMLElement>('[part=label]');
    if (!labelEl) return;

    const baseEl = this.renderRoot.querySelector<HTMLElement>('[part=base]');
    const activeOverflow = baseEl?.dataset.overflow ?? 'visible';
    const isEllipsisOrClip =
      activeOverflow === 'ellipsis' || activeOverflow === 'clip';
    const isClamped =
      activeOverflow === 'wrap' &&
      this.maxLines !== undefined &&
      this.maxLines >= 1;

    const nextTruncated =
      isEllipsisOrClip || isClamped
        ? labelEl.scrollWidth > labelEl.clientWidth + 0.5 ||
          (isClamped && labelEl.scrollHeight > labelEl.clientHeight + 0.5)
        : false;

    if (nextTruncated !== this.isLabelTruncated) {
      this.isLabelTruncated = nextTruncated;
      if (!nextTruncated) {
        this.tooltipOpen = false;
        this.tooltipDismissed = false;
      }
      this.onOverflowChange?.(nextTruncated);
      this.emit('button-overflow-change', { truncated: nextTruncated });
    }

    if (activeOverflow === 'wrap' && !isClamped) {
      const style = this.ownerDocument.defaultView?.getComputedStyle(labelEl);
      const lineHeight = Number.parseFloat(style?.lineHeight ?? '');
      const multiline =
        Number.isFinite(lineHeight) && lineHeight > 0
          ? labelEl.getBoundingClientRect().height > lineHeight * 1.5
          : false;
      if (multiline !== this.isMultiline) {
        this.isMultiline = multiline;
      }
    } else if (this.isMultiline) {
      this.isMultiline = false;
    }
  }

  private checkHitAreaOverlap(hitAreaPx: number): void {
    if (!(WarButton.development || isDevMode()) || !this.isConnected) return;
    const parent = this.parentElement;
    if (!parent) return;
    const myRect = this.getBoundingClientRect();
    if (myRect.width === 0 && myRect.height === 0) return;

    const myW = Math.max(myRect.width, hitAreaPx);
    const myH = Math.max(myRect.height, hitAreaPx);
    const myCx = myRect.left + myRect.width / 2;
    const myCy = myRect.top + myRect.height / 2;

    for (const sibling of Array.from(parent.children)) {
      if (sibling === this || sibling.localName !== 'war-button') continue;
      const otherRect = sibling.getBoundingClientRect();
      if (otherRect.width === 0 && otherRect.height === 0) continue;
      const otherHit = (sibling as WarButton).hitArea;
      const otherHitPx =
        parseLengthApproxPx(resolveHitAreaLength(otherHit)) ?? 0;
      const oW = Math.max(otherRect.width, otherHitPx);
      const oH = Math.max(otherRect.height, otherHitPx);
      const oCx = otherRect.left + otherRect.width / 2;
      const oCy = otherRect.top + otherRect.height / 2;
      if (
        Math.abs(myCx - oCx) < (myW + oW) / 2 - 0.5 &&
        Math.abs(myCy - oCy) < (myH + oH) / 2 - 0.5
      ) {
        this.emitDevWarningOnce(`hit-overlap:${hitAreaPx}`, {
          code: 'hit-area-overlap',
          prop: 'hitArea',
          value: String(this.hitArea),
          suggestion: 'increase spacing between adjacent buttons',
          message:
            'extended hit-area overlaps an adjacent war-button; add gap or reduce hit-area.',
        });
        break;
      }
    }
  }

  override attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (name === 'size' && this.reflectingSizeAttr) return;
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('locale') || changed.has('autoDirFromLocale')) {
      const previous: unknown = changed.get('locale');
      this.syncLocale(typeof previous === 'string' ? previous : undefined);
      this.syncDirection();
    } else if (this.getAttribute('dir') === 'auto') this.syncDirection();
    this.syncTestId();
    this.setAttribute('data-war-state', this.getState().state);
    if (this.perfMarks) performance.mark('war-btn:render');
    if (this.shadowRoot) {
      applyPartClasses(this.shadowRoot, this.classes, this.appliedClasses);
      this.appliedClasses = this.classes;
    }
    if (changed.has('textOrientation'))
      this.style.textOrientation = this.textOrientation ?? '';
    if (changed.has('sanitizeBidi') && this.sanitizeBidi !== 'off')
      this.shadowRoot
        ?.querySelector('slot:not([name])')
        ?.dispatchEvent(new Event('slotchange'));
    if (changed.has('disabled') && this.disabled) this.moveFocusToFallback();
    if (
      this.cta &&
      this.resolvedVariant !== 'link' &&
      this.isConnected &&
      !this.hardDisabled &&
      (changed.has('cta') || changed.has('variant') || changed.has('disabled'))
    ) {
      const activeCtas = Array.from(
        this.ownerDocument.querySelectorAll('war-button[cta]'),
      ).filter((el) => !el.hasAttribute('disabled'));
      if (activeCtas.length > 1) {
        this.emitDevWarning({
          code: 'multiple-cta',
          prop: 'cta',
          value: String(activeCtas.length),
          suggestion: 'single primary cta',
          message:
            'multiple active cta buttons detected on the same page; keep a single primary call-to-action.',
        });
      }
    }

    this.watchForm(
      (this.submitGuard || this.pendingOnSubmit) && this.type === 'submit'
        ? (this.form ?? undefined)
        : undefined,
    );
    this.renderRoot
      .querySelector('[part=base]')
      ?.classList.toggle(
        this.pressedClassName || 'is-pressed',
        this.press_.pressing,
      );
    if (this.press_.asking)
      this.renderRoot.querySelector<HTMLElement>('[data-cancel]')?.focus();
    this.checkContentRules();
    this.checkMisuse();
    this.syncChild();
    this.syncPopup();
    if (
      changed.has('label') &&
      changed.has('pressed') &&
      changed.get('label') &&
      changed.get('pressed') !== undefined
    )
      this.emitDevWarningOnce('toggle-label-change', {
        code: 'toggle-label-change',
        prop: 'label',
        value: this.label,
        suggestion: 'keep one label',
        message:
          'a toggle button label must not change with its state; aria-pressed conveys it.',
      });
    this.assignControlRef(this.control);
    const baseEl = this.renderRoot.querySelector<HTMLElement>('[part=base]');
    if (this.size === undefined) {
      const reflectedSize = baseEl?.dataset.size ?? 'md';
      if (this.getAttribute('size') !== reflectedSize) {
        this.reflectingSizeAttr = true;
        try {
          this.setAttribute('size', reflectedSize);
        } finally {
          this.reflectingSizeAttr = false;
        }
      }
    }
    const activeShape = baseEl?.dataset.shape;
    if (activeShape === 'circle') {
      const hasName = Boolean(
        this.label.trim() ||
        this.getAttribute('aria-label')?.trim() ||
        this.getAttribute('aria-labelledby')?.trim() ||
        this.slottedLabelText.trim() ||
        this.textContent?.trim(),
      );
      if (!hasName) {
        this.emitDevWarningOnce('circle-name', {
          code: 'circle-missing-accessible-name',
          prop: 'shape',
          value: 'circle',
          suggestion: 'aria-label',
          message:
            'shape="circle" requires an accessible name via label, aria-label, aria-labelledby, or text content.',
        });
      }
    }

    const isLockedStable =
      (this.stableWidth === true || this.stableWidth === 'lock') &&
      !baseEl?.hasAttribute('data-full-width') &&
      !(this.block || this.fullWidth === true);
    if (isLockedStable && this.lockedStableWidth === undefined && baseEl) {
      const width = baseEl.getBoundingClientRect().width;
      if (width > 0) this.lockedStableWidth = width;
    }

    const provider = this.isConnected
      ? resolveButtonProviderConfig(this)
      : undefined;
    const effectiveHit =
      this.hitArea !== undefined ? this.hitArea : provider?.hitArea;
    const hitLen = resolveHitAreaLength(effectiveHit);
    const hitPx = parseLengthApproxPx(hitLen);
    if (hitPx && hitPx > 0) {
      this.checkHitAreaOverlap(hitPx);
    }

    this.measureLabelOverflow();
  }

  private syncClassIcon(): void {
    this.classIcon?.remove();
    this.classIcon = undefined;
    if (!this.iconClass?.trim()) return;
    const icon = this.ownerDocument.createElement('i');
    icon.className = this.iconClass.trim();
    icon.slot = 'start';
    icon.setAttribute('aria-hidden', 'true');
    this.append(icon);
    this.classIcon = icon;
  }

  private get badgeText(): { visible: string; spoken: string } | undefined {
    if (this.badge === undefined || !Number.isFinite(this.badge)) return;
    if (this.badge === 0 && this.hideWhenZero) return;
    const { visible, exact } = formatButtonBadge(
      this.badge,
      this.badgeMax,
      this.badgeFormat === 'compact',
      canonicalLocale(this.locale),
      this.numberingSystem,
    );
    const plural = this.str('badgeCount', { count: this.badge }, true);
    const spoken =
      this.badgeLabel?.replace('{count}', exact) ?? plural ?? exact;
    return { visible, spoken };
  }

  private scheduleAnnouncement(): void {
    if (this.announceTimer !== undefined) return;
    this.announceTimer = setTimeout(() => {
      this.announceTimer = undefined;
      const message = [
        this.badgeText?.spoken,
        this.dot ? this.dotLabel : undefined,
      ]
        .filter(Boolean)
        .join(', ');
      if (message)
        buttonLiveRegion(
          this.ownerDocument,
          this.announcePoliteness,
        ).textContent = message;
    }, this.announceThrottleMs);
  }

  private checkContentRules(): void {
    const named = Boolean(
      this.label.trim() ||
      this.getAttribute('aria-label')?.trim() ||
      this.getAttribute('aria-labelledby')?.trim(),
    );
    const warn = (code: string, prop: string, message: string) =>
      this.emitDevWarningOnce(code, {
        code,
        prop,
        value: '',
        suggestion: prop,
        message,
      });
    if (this.iconOnly && !named && this.a11yWarnings)
      warn(
        'icon-only-missing-name',
        'aria-label',
        'icon-only buttons require an accessible name via label, aria-label or aria-labelledby.',
      );
    const spoken = (this.label || this.getAttribute('aria-label') || '')
      .trim()
      .toLowerCase();
    const visible = (this.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    if (!this.iconOnly && spoken && visible && !spoken.includes(visible))
      warn(
        'label-not-in-name',
        'aria-label',
        'the accessible name must contain the visible label (WCAG 2.5.3).',
      );
    if (this.iconOnly && this.dot && !this.dotLabel)
      warn(
        'dot-missing-label',
        'dotLabel',
        'dot on an icon-only button requires dotLabel.',
      );
    if (this.imageSrc && !named && !this.imageAlt && !this.textContent?.trim())
      warn(
        'image-missing-name',
        'imageAlt',
        'image content without a label requires aria-label or imageAlt.',
      );
    if (this.caret && !this.hasPopup)
      warn(
        'caret-missing-popup',
        'hasPopup',
        'caret requires has-popup so the popup is announced.',
      );
    if (
      this.querySelector(
        '[slot] :is(a[href],button,input,select,textarea,[tabindex]), [slot]:is(a[href],button,input,select,textarea,[tabindex])',
      )
    )
      warn(
        'focusable-slot-content',
        'slot',
        'button slots must not contain focusable elements.',
      );
  }

  private get hardDisabled(): boolean {
    return this.disabled || this.disabledByForm;
  }

  private get isSoftDisabled(): boolean {
    return this.softDisabled || this.focusableWhenDisabled;
  }

  private get busy(): boolean {
    return this.loading || this.pending;
  }

  private get blocked(): boolean {
    return (
      this.hardDisabled ||
      this.isSoftDisabled ||
      this.loading ||
      this.cooling ||
      (this.pending && this.pendingPolicy === 'ignore') ||
      this.forcedState === 'disabled'
    );
  }

  /** Serialisable snapshot of the current interaction state. */
  getState(): WarButtonStateSnapshot {
    const flags = {
      disabled: this.hardDisabled,
      softDisabled: this.isSoftDisabled,
      loading: this.busy,
      cooldown: this.cooling,
      feedback: this.feedback,
      readOnly: this.readOnly,
      selected: this.pressed === true,
    };
    return {
      ...flags,
      state: resolveButtonState(flags),
      spinnerVisible: this.spinnerShown,
    };
  }

  /** Moves to a state programmatically; returns false when vetoed. */
  setState(state: 'idle' | 'loading' | 'success' | 'error'): boolean {
    if (state === 'success' || state === 'error')
      return this.showFeedback(state, 'api', undefined);
    if (!this.announceState(state, 'api')) return false;
    this.clearFeedback();
    this.pending = state === 'loading';
    if (state === 'idle') this.loading = false;
    return true;
  }

  /** Cancels timers and pending work and returns to idle. */
  reset(): void {
    this.activation?.abort();
    this.activation = undefined;
    this.submitted = false;
    this.clearTimers();
    this.pending = false;
    this.loading = false;
    this.spinnerShown = false;
    this.clearFeedback();
  }

  private announceState(
    to: string,
    source: 'user' | 'promise' | 'timer' | 'api' | 'prop',
  ): boolean {
    const detail = { from: this.getState().state, to, source };
    if (!this.emit('before-state-change', detail, { cancelable: true }))
      return false;
    queueMicrotask(() => this.emit('state-change', detail));
    return true;
  }

  private clearFeedback(): void {
    clearTimeout(this.feedbackTimer);
    this.feedback = undefined;
    this.feedbackText = '';
  }

  private clearTimers(): void {
    clearTimeout(this.spinnerTimer);
    clearTimeout(this.feedbackTimer);
    this.spinnerTimer = undefined;
  }

  private showFeedback(
    state: 'success' | 'error',
    source: 'promise' | 'api',
    error: unknown,
  ): boolean {
    if (!this.announceState(state, source)) return false;
    clearTimeout(this.feedbackTimer);
    this.pending = false;
    this.loading = false;
    this.feedback = state;
    const text =
      state === 'success'
        ? (this.successText ??
          (this.copyText === undefined ? undefined : this.str('copied')))
        : typeof this.errorText === 'function'
          ? this.errorText(error)
          : (this.errorText ??
            (this.copyText === undefined ? undefined : this.str('copyFailed')));
    this.feedbackText = text ?? '';
    if (text)
      buttonLiveRegion(
        this.ownerDocument,
        state === 'error' ? 'assertive' : 'polite',
      ).textContent = text;
    if (this.feedbackDuration > 0)
      this.feedbackTimer = setTimeout(() => {
        if (this.announceState('idle', 'timer')) this.clearFeedback();
      }, this.feedbackDuration);
    return true;
  }

  private syncSpinner(): void {
    clearTimeout(this.spinnerTimer);
    this.spinnerTimer = undefined;
    const show = () => {
      this.spinnerShown = true;
      this.spinnerSince = Date.now();
      const region = buttonLiveRegion(this.ownerDocument, 'polite');
      region.lang = this.resolvedLocale ?? '';
      region.textContent = this.loadingText || this.str('loading') || '';
    };
    if (this.busy) {
      if (this.spinnerShown) return;
      if (this.spinnerDelay > 0)
        this.spinnerTimer = setTimeout(show, this.spinnerDelay);
      else show();
      return;
    }
    if (!this.spinnerShown) return;
    const rest = this.spinnerMinDuration - (Date.now() - this.spinnerSince);
    if (rest > 0)
      this.spinnerTimer = setTimeout(() => (this.spinnerShown = false), rest);
    else this.spinnerShown = false;
  }

  private startCooldown(): void {
    if (this.cooldownMs <= 0) return;
    clearTimeout(this.cooldownTimer);
    this.cooling = true;
    this.cooldownTimer = setTimeout(() => {
      this.cooling = false;
      this.cooldownTimer = undefined;
    }, this.cooldownMs);
  }

  private announceLoadedText(): void {
    if (!this.announceLoaded) return;
    const region = buttonLiveRegion(this.ownerDocument, 'polite');
    region.lang = this.resolvedLocale ?? '';
    region.textContent = this.str('loaded') ?? '';
  }

  private copyToClipboard(text: string): Promise<void> {
    const write =
      this.ownerDocument.defaultView?.navigator.clipboard?.writeText(text);
    return (write ?? Promise.reject(new Error('unavailable'))).then(
      () => {
        this.emit('copy', { text });
      },
      (error: unknown) => {
        this.emit('copyerror', {
          reason: error instanceof Error ? error.message : 'denied',
        });
        throw error;
      },
    );
  }

  /** One catalogue string for this button's locale, labels and provider. */
  private str(
    key: WarButtonStringKey,
    params?: Record<string, string | number>,
    noDefault?: boolean,
  ): string | undefined {
    return resolveButtonString({
      key,
      params,
      noDefault,
      locale: this.resolvedLocale,
      labels: this.labels,
      provider: this.i18nProvider,
      host: this,
    });
  }

  private activateAfterPaint(nativeEvent: Event): void {
    const pointerType = this.press_.pointerType;
    const run = () => {
      this.press_.pointerType = pointerType;
      this.runActivation(nativeEvent);
    };
    const view = this.ownerDocument.defaultView;
    if (!this.deferAction || !view) run();
    else view.requestAnimationFrame(() => view.setTimeout(run));
  }

  private runActivation(nativeEvent: Event | undefined): void {
    if (this.pendingPolicy === 'restart') this.activation?.abort();
    const controller = new AbortController();
    this.activation = controller;
    const result =
      this.copyText === undefined
        ? this.onActivate?.({
            pointerType: this.press_.pointerType,
            signal: controller.signal,
            nativeEvent,
            value: this.value,
          })
        : this.copyToClipboard(this.copyText);
    if (this.perfMarks) performance.mark('war-btn:activate');
    this.emit('activate', {
      pointerType: this.press_.pointerType,
      value: this.value,
    });
    this.press_.pointerType = 'virtual';
    if (!isThenable(result) || !this.autoLoading) {
      this.startCooldown();
      return;
    }
    if (!this.announceState('loading', 'promise')) return;
    this.clearFeedback();
    this.pending = true;
    result.then(
      () => {
        if (controller.signal.aborted || this.activation !== controller) return;
        this.onSettled?.();
        if (this.loading) {
          this.pending = false;
          return;
        }
        this.announceLoadedText();
        this.showFeedback('success', 'promise', undefined);
        this.startCooldown();
      },
      (error: unknown) => {
        if (controller.signal.aborted || this.activation !== controller) return;
        this.onSettled?.(error);
        this.emit('settled', { error });
        if (this.loading) {
          this.pending = false;
          return;
        }
        this.showFeedback('error', 'promise', error);
        this.startCooldown();
      },
    );
  }

  private get effectiveInverse(): boolean {
    return this.inverse !== undefined ? this.inverse : this.inheritedInverse;
  }

  private readonly onStartSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: false })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE &&
            (node.textContent?.trim() ?? '') !== ''),
      );
    if (hasContent !== this.hasStartSlot) {
      this.hasStartSlot = hasContent;
    }
  };

  private readonly onEndSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: false })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE &&
            (node.textContent?.trim() ?? '') !== ''),
      );
    if (hasContent !== this.hasEndSlot) {
      this.hasEndSlot = hasContent;
    }
  };

  private readonly onDefaultSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const text = slot
      .assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
    this.applyBidiSanitizing(slot);
    if (text !== this.slottedLabelText) {
      this.slottedLabelText = text;
    }
    queueMicrotask(() => this.measureLabelOverflow());
  };

  private applyBidiSanitizing(slot: HTMLSlotElement): void {
    if (this.sanitizeBidi === 'off') return;
    let removed = 0;
    const kinds = new Set<string>();
    for (const node of slot.assignedNodes({ flatten: true })) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent) continue;
      const result = sanitizeBidi(node.textContent, this.sanitizeBidi);
      if (result.text === node.textContent) continue;
      node.textContent = result.text;
      removed += result.removed;
      for (const kind of result.kinds) kinds.add(kind);
    }
    if (removed > 0 || kinds.size > 0)
      this.emit('bidisanitize', { removed, kinds: [...kinds] });
  }

  private readonly handleTooltipOpen = (): void => {
    const hasText =
      (this.truncateTooltip && this.isLabelTruncated) ||
      (this.isSoftDisabled && Boolean(this.disabledReason));
    if (hasText && !this.tooltipDismissed) {
      this.tooltipOpen = true;
    }
  };

  private readonly handleTooltipClose = (): void => {
    this.tooltipOpen = false;
    this.tooltipDismissed = false;
  };

  private readonly handleButtonKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.press_.end(false, event);
      this.press_.disarm('escape');
      if (this.tooltipOpen) {
        this.tooltipOpen = false;
        this.tooltipDismissed = true;
        event.stopPropagation();
      }
      return;
    }
    if (this.popupId && !this.blocked) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        void this.openPopup(event.key === 'ArrowDown' ? 'first' : 'last');
        return;
      }
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const link = (event.currentTarget as Element).matches('a[href]');
    if (link && event.key === 'Enter') {
      this.press_.pointerType = 'keyboard';
      return;
    }
    event.preventDefault();
    if (this.blocked || event.isComposing) return;
    if (event.repeat && !(this.allowKeyRepeat && event.key === 'Enter')) return;
    if (!this.press_.start('keyboard', event)) return;
    if (event.key === 'Enter' && this.holdToConfirmMs <= 0) {
      this.press_.end(true, event);
      if (this.popupId && !this.expanded) void this.openPopup('first');
      else this.click();
    }
  };

  private readonly handleKeyup = (event: KeyboardEvent): void => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!this.press_.pressing) return;
    this.press_.end(true, event);
    if (this.popupId && !this.expanded) void this.openPopup('first');
    else this.click();
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.blocked) {
      event.preventDefault();
      return;
    }
    if (event.button > 0) return;
    const type = event.pointerType;
    this.press_.start(
      type === 'touch' || type === 'pen' ? type : 'mouse',
      event,
    );
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    this.press_.end(true, event);
  };

  private readonly handlePointerCancel = (event: PointerEvent): void => {
    this.press_.end(false, event);
  };

  private readonly handlePointerLeave = (event: PointerEvent): void => {
    this.press_.leave(event);
  };

  private readonly handlePointerEnter = (event: PointerEvent): void => {
    this.press_.enter(event);
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    this.press_.move(event);
  };

  private readonly handleBlur = (event: FocusEvent): void => {
    this.press_.end(false, event);
    if (this.disarmOnBlur) this.press_.disarm('blur');
  };

  /** Activates through every guard; resolves whether the action ran at once. */
  async activate(): Promise<boolean> {
    await this.updateComplete;
    this.lastOutcome = false;
    this.click();
    return this.lastOutcome;
  }

  /** Reproduces the full press lifecycle, then activates. */
  async press(): Promise<boolean> {
    await this.updateComplete;
    if (this.blocked || !this.press_.start('virtual')) return false;
    this.press_.end(true);
    return this.activate();
  }

  private readonly onGuardedSubmit = (): void => {
    this.submitted = true;
    if (this.pendingOnSubmit && this.submitting) this.setState('loading');
  };

  private readonly onGuardedReset = (): void => {
    this.submitted = false;
    if (this.pendingOnSubmit) this.setState('idle');
  };

  private watchForm(form: HTMLFormElement | undefined): void {
    if (form === this.guardedForm) return;
    this.guardedForm?.removeEventListener('submit', this.onGuardedSubmit);
    this.guardedForm?.removeEventListener('reset', this.onGuardedReset);
    form?.addEventListener('submit', this.onGuardedSubmit);
    form?.addEventListener('reset', this.onGuardedReset);
    this.guardedForm = form;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const drop = () => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    if (this.blocked || this.readOnly) {
      if (this.pending) this.press_.ignorePending();
      drop();
      return;
    }
    if (this.submitGuard && this.type === 'submit' && this.submitted) {
      this.onActivateIgnored?.({ reason: 'submit-guard' });
      drop();
      return;
    }
    const verdict = this.press_.gate(event, () => {
      if (this.blocked) return;
      this.perform(event);
      if (this.href !== undefined)
        this.ownerDocument.defaultView?.open(
          this.href,
          this.target ?? '_self',
          'noopener',
        );
    });
    if (verdict !== 'now') {
      drop();
      return;
    }
    this.perform(event);
  };

  private perform(event: MouseEvent): void {
    this.lastOutcome = true;
    if (!this.emit('click', { type: this.type }, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (
      this.pressed !== undefined &&
      !this.hasAttribute('data-war-group-pressed') &&
      !this.closest('war-button-group')
    ) {
      const next = !this.pressed;
      if (!this.controlled) this.pressed = next;
      if (this.toggleable && !this.controlled) this.selected = next;
      this.onPressedChange?.(next);
      this.emit('button-pressed-change', { pressed: next });
      this.emit('selected-change', { selected: next, originalEvent: event });
    }
    this.press_.schedule(() => this.activateAfterPaint(event));
    if (this.href || this.as === 'a') {
      this.routeLink(event);
      return;
    }
    const form = this.form;
    if (!form) return;
    if (this.type === 'reset') form.reset();
    if (this.type !== 'submit') return;

    const submitter = this.ownerDocument.createElement('button');
    submitter.hidden = true;
    submitter.type = 'submit';
    submitter.name = this.name;
    submitter.value = this.value;
    for (const [name, value] of [
      ['formaction', this.formAction],
      ['formmethod', this.formMethod],
      ['formenctype', this.formEnctype],
      ['formtarget', this.formTarget],
    ] as const)
      if (value) submitter.setAttribute(name, value);
    submitter.formNoValidate = this.formNoValidate;
    form.append(submitter);
    this.submitting = true;
    try {
      form.requestSubmit(submitter);
    } finally {
      this.submitting = false;
      submitter.remove();
    }
  }

  private syncPopup(): void {
    const popup =
      this.popupId && this.expanded
        ? (this.ownerDocument.getElementById(this.popupId) ?? undefined)
        : undefined;
    const control = this.control;
    if (popup) control?.setAttribute('aria-controls', popup.id);
    else control?.removeAttribute('aria-controls');
    if (control && 'ariaControlsElements' in control)
      control.ariaControlsElements = popup ? [popup] : null;
    if (popup === this.popup) return;
    this.popup?.removeEventListener('keydown', this.onPopupKeydown);
    popup?.addEventListener('keydown', this.onPopupKeydown);
    this.popup = popup;
  }

  private readonly onPopupKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' && event.key !== 'Tab') return;
    // Focus returns to the button first, so Tab continues from it.
    this.control?.focus();
    this.click();
  };

  private async openPopup(edge: 'first' | 'last'): Promise<void> {
    if (!this.expanded) this.click();
    // The owner renders the popup in response to the click.
    await new Promise((done) => setTimeout(done));
    const items = this.ownerDocument
      .getElementById(this.popupId ?? '')
      ?.querySelectorAll<HTMLElement>(
        '[role^=menuitem],[role=option],button,a[href]',
      );
    items?.[edge === 'first' ? 0 : items.length - 1]?.focus();
  }

  private routeLink(event: MouseEvent): void {
    const { href, target, download, navigate } = this;
    if (!href || !navigate) return;
    if (!shouldRouteButtonClick(event, target, download)) return;
    event.preventDefault();
    navigate(href);
  }

  private closeConfirm(confirmed: boolean): void {
    this.press_.answer(confirmed);
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
  }

  private labelledByText(): string {
    const ids = this.getAttribute('aria-labelledby')?.split(/\s+/u) ?? [];
    return ids
      .map((id) => this.ownerDocument.getElementById(id)?.textContent?.trim())
      .filter(Boolean)
      .join(' ');
  }

  private wrapIcon(graphic: unknown, name: string | undefined): unknown {
    if (!name) return graphic;
    const pending =
      graphic === nothing && !!this.iconLoader && !hasButtonIcon(name);
    if (graphic === nothing && !pending) return graphic;
    const decorative = this.iconDecorative;
    return html`<span
      part="icon"
      data-icon=${name}
      ?data-icon-pending=${pending}
      ?data-icon-mirror=${this.iconMirror}
      role=${ifDefined(decorative ? undefined : 'img')}
      aria-label=${ifDefined(decorative ? undefined : this.iconLabel)}
      aria-hidden=${ifDefined(decorative ? 'true' : undefined)}
      >${graphic}</span
    >`;
  }

  private get rootDir(): 'ltr' | 'rtl' | undefined {
    const own = this.getAttribute('dir');
    return own || (this.autoDirFromLocale && canonicalLocale(this.locale))
      ? this.resolvedDir
      : undefined;
  }

  private get rootLang(): string | undefined {
    const own = canonicalLocale(this.locale);
    return own === this.contextLocale ? undefined : own;
  }

  override render() {
    if (this.asChild)
      return html`<slot @slotchange=${() => this.requestUpdate()}></slot>`;
    const mode = this.loadingMode;
    const replaced = mode === 'replace' && (this.loadingText ?? '') !== '';
    const rawText = this.slottedLabelText || this.textContent?.trim() || '';
    const fullLabelText = this.label.trim() || rawText;
    const badge = this.badgeText;
    const spokenExtras = [
      badge?.spoken,
      this.dot ? this.dotLabel : undefined,
      this.descriptionPlacement && !this.describeDescription
        ? this.description
        : undefined,
    ].filter(Boolean);
    const explicitName =
      this.label.trim() ||
      this.getAttribute('aria-label')?.trim() ||
      this.labelledByText() ||
      (mode === 'hide' ? rawText : '') ||
      (this.imageSrc && !rawText ? this.imageAlt : '') ||
      '';
    const newTab = this.newTabIndicator && this.target === '_blank';
    const label = explicitName
      ? [
          explicitName,
          ...spokenExtras,
          ...(newTab ? [this.newTabText] : []),
        ].join(', ')
      : undefined;
    const locked = this.lockedWidth;
    const variant = this.resolvedVariant;
    const intent = this.resolvedIntent;
    const inverse = this.effectiveInverse;
    const isDashed =
      this.dashed && (variant === 'outlined' || variant === 'ghost');
    const isCta = this.cta && variant !== 'link';
    const isAttention = isCta && this.attention;

    const provider = resolveButtonProviderConfig(this);
    if (provider.hasGlobalCircleShape) {
      this.emitDevWarningOnce('provider-circle', {
        code: 'provider-circle-shape',
        prop: 'shape',
        value: 'circle',
        suggestion: 'pill or rounded',
        message:
          'setting shape="circle" globally on WarConfigProvider forces all buttons into fixed-aspect icon circles; prefer per-button circle.',
      });
    }

    const effSize =
      this.size !== undefined ? this.size : (provider.size ?? 'md');
    const effDensity =
      this.density !== undefined
        ? this.density
        : (provider.density ?? 'comfortable');
    const effShape =
      this.shape !== undefined ? this.shape : (provider.shape ?? 'default');
    const effFullWidth = this.block
      ? true
      : this.fullWidth !== undefined
        ? this.fullWidth
        : (provider.fullWidth ?? false);
    const effContentAlign =
      this.contentAlign !== undefined
        ? this.contentAlign
        : (provider.contentAlign ?? 'center');
    const effOverflow =
      this.overflow !== undefined
        ? this.overflow
        : (provider.overflow ?? 'visible');
    const effHitArea =
      this.hitArea !== undefined ? this.hitArea : (provider.hitArea ?? 'none');
    const effHitPointer =
      this.hitAreaPointer !== undefined
        ? this.hitAreaPointer
        : (provider.hitAreaPointer ?? 'always');

    const hasResponsiveMap =
      isBreakpointMap(effSize) ||
      isBreakpointMap(effDensity) ||
      isBreakpointMap(effShape) ||
      isBreakpointMap(effFullWidth) ||
      isBreakpointMap(effContentAlign) ||
      isBreakpointMap(effOverflow);

    let responsiveStyleBlock: string | undefined;
    let baseSize: WarButtonNamedSize | WarButtonCustomSize = 'md';
    let baseDensity: WarButtonDensity = 'comfortable';
    let baseShape: WarButtonShape = 'default';
    let baseFullWidth = false;
    let baseContentAlign: WarButtonContentAlign = 'center';
    let baseOverflow: WarButtonOverflow = 'visible';

    if (hasResponsiveMap) {
      const sizeSeries = resolveBreakpointSeries<
        WarButtonNamedSize | WarButtonCustomSize
      >(effSize, 'md', (v) => this.normalizeNamedOrCustomSize(v));
      const densitySeries = resolveBreakpointSeries<WarButtonDensity>(
        effDensity,
        'comfortable',
        (v) => enumOr(v, BUTTON_DENSITIES, undefined),
      );
      const shapeSeries = resolveBreakpointSeries<WarButtonShape>(
        effShape,
        'default',
        (v) => enumOr(v, BUTTON_SHAPES, undefined),
      );
      const fwSeries = resolveBreakpointSeries<boolean>(
        effFullWidth,
        false,
        (v) => (typeof v === 'boolean' ? v : undefined),
      );
      const alignSeries = resolveBreakpointSeries<WarButtonContentAlign>(
        effContentAlign,
        'center',
        (v) => enumOr(v, BUTTON_CONTENT_ALIGNS, undefined),
      );
      const overflowSeries = resolveBreakpointSeries<WarButtonOverflow>(
        effOverflow,
        'visible',
        (v) => enumOr(v, BUTTON_OVERFLOWS, undefined),
      );

      const combinedSeries = {} as Record<
        WarButtonBreakpointKey,
        ResponsiveRuleInput
      >;
      for (const bp of ['base', 'sm', 'md', 'lg', 'xl'] as const) {
        if (shapeSeries[bp] === 'circle' && fwSeries[bp]) {
          this.emitDevWarningOnce(`circle-fw:${bp}`, {
            code: 'circle-with-full-width',
            prop: 'fullWidth',
            value: 'true',
            suggestion: 'pill',
            message: `fullWidth is ignored when shape="circle" (breakpoint ${bp}).`,
          });
        }
        combinedSeries[bp] = {
          size: sizeSeries[bp],
          density: densitySeries[bp],
          shape: shapeSeries[bp],
          fullWidth: fwSeries[bp],
          contentAlign: alignSeries[bp],
          overflow: overflowSeries[bp],
          hasEndSlot: this.hasEndSlot,
        };
      }

      baseSize = sizeSeries.base;
      baseDensity = densitySeries.base;
      baseShape = shapeSeries.base;
      baseFullWidth = fwSeries.base && baseShape !== 'circle';
      baseContentAlign = alignSeries.base;
      baseOverflow = overflowSeries.base;

      let hasContainer = false;
      if (this.responsive === 'container') {
        hasContainer = Boolean(findContainerAncestor(this, this.containerName));
        if (!hasContainer && this.isConnected) {
          this.emitDevWarningOnce(`no-container:${this.containerName ?? ''}`, {
            code: 'missing-container-ancestor',
            prop: 'responsive',
            value: 'container',
            suggestion: 'add container-type: inline-size to an ancestor',
            message:
              'responsive="container" found no ancestor with container-type: inline-size; falling back to viewport breakpoints.',
          });
        }
      }

      responsiveStyleBlock = buildResponsiveCss(
        combinedSeries,
        this.responsive,
        provider.breakpoints ?? {},
        provider.containerBreakpoints ?? {},
        this.containerName,
        hasContainer,
      );
    } else {
      baseSize = this.normalizeNamedOrCustomSize(effSize) ?? 'md';
      baseDensity = enumOr(effDensity, BUTTON_DENSITIES, 'comfortable');
      baseShape = enumOr(effShape, BUTTON_SHAPES, 'default');
      const rawFullWidth = effFullWidth === true;
      if (baseShape === 'circle' && rawFullWidth) {
        this.emitDevWarningOnce('circle-fw', {
          code: 'circle-with-full-width',
          prop: 'fullWidth',
          value: 'true',
          suggestion: 'pill',
          message: 'fullWidth is ignored when shape="circle".',
        });
      }
      baseFullWidth = rawFullWidth && baseShape !== 'circle';
      baseContentAlign = enumOr(
        effContentAlign,
        BUTTON_CONTENT_ALIGNS,
        'center',
      );
      baseOverflow = enumOr(effOverflow, BUTTON_OVERFLOWS, 'visible');
    }

    this.syncHostAttr(
      'data-shape',
      baseShape !== 'default' ? baseShape : undefined,
    );
    this.syncHostAttr('data-full-width', baseFullWidth || undefined);
    this.syncHostAttr(
      'data-fluid',
      this.fluid && baseShape !== 'circle' ? true : undefined,
    );
    this.syncHostAttr('data-self-align', this.selfAlign);

    const customStyles: Record<string, string | undefined> = {};
    if (locked) {
      customStyles['inline-size'] = `${locked}px`;
    } else if (this.lockedStableWidth && !baseFullWidth) {
      customStyles['min-inline-size'] = `${this.lockedStableWidth}px`;
    }

    if (typeof baseSize !== 'string') {
      const h = normalizeCssLength(baseSize.height).value;
      const pi = normalizeCssLength(baseSize.paddingInline).value;
      const fs = normalizeCssLength(baseSize.fontSize).value;
      const is = normalizeCssLength(baseSize.iconSize).value;
      const g = normalizeCssLength(baseSize.gap).value;
      if (h) customStyles['--war-button-height'] = h;
      if (pi) customStyles['--war-button-padding-inline'] = pi;
      if (fs) customStyles['--war-button-font-size'] = fs;
      if (is) customStyles['--war-button-icon-size'] = is;
      if (g) customStyles['--war-button-gap'] = g;
    }

    const iconSizeOverride = normalizeCssLength(this.iconSize);
    if (iconSizeOverride.value && !iconSizeOverride.isNegative) {
      customStyles['--war-button-icon-size'] = iconSizeOverride.value;
    }

    const minW = normalizeCssLength(this.minWidth);
    const hasMinWidth = Boolean(minW.value && !minW.isNegative);
    if (hasMinWidth && minW.value) {
      customStyles['--war-button-min-width'] = minW.value;
    }

    const maxW = normalizeCssLength(this.maxWidth);
    if (maxW.value && !maxW.isNegative) {
      customStyles['--war-button-max-width'] = maxW.value;
    }

    const lines = this.maxLines ?? this.labelLines;
    const clampedLines =
      baseOverflow === 'wrap' &&
      lines !== undefined &&
      Number.isFinite(lines) &&
      lines > 1
        ? Math.round(lines)
        : undefined;
    if (clampedLines !== undefined) {
      customStyles['--_btn-max-lines'] = String(clampedLines);
    }

    const hitAreaLen = resolveHitAreaLength(effHitArea);
    if (hitAreaLen) {
      customStyles['--_btn-hit-area'] = hitAreaLen;
    }

    const gap = normalizeCssLength(this.iconGap);
    if (gap.value && !gap.isNegative)
      customStyles['--war-button-gap'] = gap.value;

    const registeredColor = getRegisteredIntent(intent);
    const activeCustomColor =
      intent === 'custom' ? this.customColor : registeredColor;
    const isCustomIntent = Boolean(
      activeCustomColor && parseButtonColor(activeCustomColor),
    );

    const contrastMode = this.contrastMode ?? 'auto';
    const palette =
      isCustomIntent && activeCustomColor
        ? deriveIntentPalette(activeCustomColor, {
            dark: this.effectiveDark,
            inverse,
            labelColor: this.labelColor,
            contrastMode,
            variant,
            intent,
          })
        : undefined;

    if (palette) {
      customStyles['--_custom-base'] = palette.base;
      customStyles['--_custom-on'] = palette.onBase;
      customStyles['--_custom-soft-bg'] = palette.softBg;
      customStyles['--_custom-soft-fg'] = palette.softFg;
      customStyles['--_custom-border'] = palette.border;
      customStyles['--_custom-grad-from'] = palette.gradientFrom;
      customStyles['--_custom-grad-to'] = palette.gradientTo;
      if (palette.contrastWarning && variant !== 'gradient') {
        this.emitContrastWarning(palette.contrastWarning, contrastMode);
      }
    }

    let isGradientFlat = false;
    if (variant === 'gradient') {
      customStyles['--war-button-gradient-angle'] = `${this.gradientAngle}deg`;
      const validFrom = parseButtonColor(this.gradientFrom)
        ? this.gradientFrom!.trim()
        : undefined;
      const validTo = parseButtonColor(this.gradientTo)
        ? this.gradientTo!.trim()
        : undefined;
      if (validFrom) customStyles['--war-button-gradient-from'] = validFrom;
      if (validTo) customStyles['--war-button-gradient-to'] = validTo;

      const evalFrom = validFrom ?? palette?.gradientFrom;
      const evalTo = validTo ?? palette?.gradientTo;
      if (evalFrom && evalTo) {
        isGradientFlat = evalFrom.toLowerCase() === evalTo.toLowerCase();
        const gradCheck = evaluateGradientContrast(evalFrom, evalTo, {
          dark: this.effectiveDark,
          inverse,
          labelColor: this.labelColor,
          contrastMode,
          intent,
        });
        if (gradCheck) {
          customStyles['--_custom-grad-fg'] = gradCheck.labelHex;
          if (gradCheck.warning) {
            this.emitContrastWarning(gradCheck.warning, contrastMode);
          }
        }
      } else if (validFrom && !validTo && palette) {
        const gradCheck = evaluateGradientContrast(
          validFrom,
          palette.gradientTo,
          {
            dark: this.effectiveDark,
            inverse,
            labelColor: this.labelColor,
            contrastMode,
            intent,
          },
        );
        if (gradCheck) {
          customStyles['--_custom-grad-fg'] = gradCheck.labelHex;
          if (gradCheck.warning) {
            this.emitContrastWarning(gradCheck.warning, contrastMode);
          }
        }
      }
    }

    const stateIcon =
      this.iconStates?.[
        this.busy
          ? 'loading'
          : (this.feedback ?? (this.pressed ? 'pressed' : 'default'))
      ] ??
      (this.pressed ? this.iconPressed : undefined) ??
      this.iconStates?.['default'];
    const shorthandEnd = this.iconPosition === 'end';
    const startName =
      stateIcon ??
      this.iconStart ??
      this.startIcon ??
      (shorthandEnd ? undefined : this.icon);
    const endName = this.iconEnd ?? (shorthandEnd ? this.icon : undefined);
    this.requestIcon(startName);
    this.requestIcon(endName);
    const startGraphic = this.hasStartSlot
      ? nothing
      : this.avatarName !== undefined || this.avatarSrc
        ? renderButtonAvatar(
            this.avatarSrc,
            this.avatarName ?? rawText,
            this.avatarFailed,
            () => (this.avatarFailed = true),
          )
        : this.imageSrc
          ? html`<img
              part="image"
              src=${this.imageSrc}
              alt=${explicitName || rawText ? '' : (this.imageAlt ?? '')}
              draggable="false"
            />`
          : this.iconSprite
            ? renderButtonSvgSprite(this.iconSprite)
            : this.wrapIcon(
                renderButtonStartGraphic(
                  this.awaitingIcon(startName) ? undefined : startName,
                  this.intentIcon && !this.awaitingIcon(startName),
                  intent,
                ),
                startName,
              );
    const endGraphic = endName
      ? this.wrapIcon(
          renderButtonStartGraphic(
            this.awaitingIcon(endName) ? undefined : endName,
            false,
            intent,
          ),
          endName,
        )
      : nothing;

    const candidates =
      Array.isArray(this.stableWidth) && !baseFullWidth
        ? this.stableWidth.filter((c) => typeof c === 'string')
        : undefined;
    const hasCandidates = Boolean(candidates && candidates.length > 0);

    const below = this.descriptionPlacement === 'below';
    const shortcut = this.shortcut
      ? parseButtonShortcut(
          this.shortcut,
          /Mac|iPhone|iPad/u.test(
            this.ownerDocument.defaultView?.navigator.platform ?? '',
          ),
        )
      : undefined;
    const snapshot = this.getState();
    const reason =
      this.isSoftDisabled && this.disabledReason
        ? this.disabledReason
        : undefined;
    const activeLabelBody = replaced
      ? this.loadingText
      : this.press_.armed
        ? this.confirmText
        : this.feedbackText
          ? this.feedbackText
          : html`<slot name="label"
              ><slot @slotchange=${this.onDefaultSlotChange}></slot
            ></slot>`;
    const labelHidden = mode === 'hide' || baseShape === 'circle';
    const hasTooltip =
      this.truncateTooltip && this.isLabelTruncated && fullLabelText !== '';

    const defaultContents = html`
      ${
        this.spinnerShown
          ? html`<span part="spinner" aria-hidden="true"></span>`
          : nothing
      }
      <span part="start"
        ><slot name="start" @slotchange=${this.onStartSlotChange}
          >${startGraphic}</slot
        ></span
      >
      <span part="text"
        ><span
          part="label"
          dir=${ifDefined(this.isolateLabel ? 'auto' : undefined)}
          ?data-isolate=${this.isolateLabel}
          ?data-hidden=${labelHidden}
          ?data-stable-candidates=${hasCandidates}
          >${
            hasCandidates
              ? html`<span part="label-slot">${activeLabelBody}</span
                  >${candidates!.map(
                    (candidate) =>
                      html`<span part="label-candidate" aria-hidden="true"
                        >${candidate}</span
                      >`,
                  )}`
              : activeLabelBody
          }</span
        ><slot name="description"
          >${
            below && this.description
              ? html`<span part="description" id=${`${this.tooltipId}-desc`}
                  >${this.description}</span
                >`
              : nothing
          }</slot
        ></span
      >
      <span part="end"
        >${endGraphic}<slot
          name="end"
          @slotchange=${this.onEndSlotChange}
        ></slot
      ></span>
      <slot name="shortcut">${renderButtonKbd(shortcut)}</slot>
      <slot name="badge"
        >${
          badge
            ? html`<span
                  part="badge"
                  aria-hidden="true"
                  data-placement=${this.badgePlacement ?? 'inline'}
                  >${badge.visible}</span
                >${
                  explicitName
                    ? nothing
                    : html`<span class="sr-only">${badge.spoken}</span>`
                }`
            : nothing
        }</slot
      >
      ${
        this.dot
          ? html`<span
                part="dot"
                aria-hidden="true"
                data-status=${this.dot}
                data-placement=${this.iconOnly ? 'corner' : 'inline'}
              ></span
              >${
                this.dotLabel && !explicitName
                  ? html`<span class="sr-only">${this.dotLabel}</span>`
                  : nothing
              }`
          : nothing
      }
      ${
        this.caret
          ? html`<slot name="caret"
              ><svg
                part="caret"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
                focusable="false"
              >
                <path d="m6 9 6 6 6-6" /></svg
            ></slot>`
          : nothing
      }
    `;
    const hold = this.press_.holdProgress
      ? html`<span
          part="hold"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="1"
          aria-valuenow=${this.press_.holdProgress.toFixed(2)}
          style=${styleMap({
            'inline-size': `${this.press_.holdProgress * 100}%`,
          })}
        ></span>`
      : nothing;
    const newTabNode = newTab
      ? html`<span part="new-tab" aria-hidden="true">↗</span>${
            explicitName
              ? nothing
              : html`<span class="sr-only">${this.newTabText}</span>`
          }`
      : nothing;
    const contents = this.renderContent
      ? this.renderContent({
          label: fullLabelText,
          pressed: this.pressed,
          loading: this.busy,
          disabled: this.hardDisabled,
          badge: this.badge,
        })
      : defaultContents;

    const confirmNode = this.press_.asking
      ? html`<span
          part="confirm"
          role="alertdialog"
          aria-label=${this.confirmMessage}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key === 'Escape') this.closeConfirm(false);
          }}
          >${this.confirmMessage}<button
            type="button"
            data-cancel
            @click=${() => this.closeConfirm(false)}
          >
            ${this.cancelText}</button
          ><button
            type="button"
            data-accept
            @click=${() => this.closeConfirm(true)}
          >
            OK
          </button></span
        >`
      : nothing;
    const reasonNode = reason
      ? html`<span
          part="tooltip"
          id=${`${this.tooltipId}-reason`}
          role="tooltip"
          ?hidden=${!this.tooltipOpen}
          >${reason}</span
        >`
      : nothing;
    const tooltipNode = hasTooltip
      ? html`<span
          part="tooltip"
          id=${this.tooltipId}
          role="tooltip"
          ?hidden=${!this.tooltipOpen}
          >${fullLabelText}</span
        >`
      : nothing;

    const renderAsLink =
      this.as === 'a' || (this.as === undefined && Boolean(this.href));
    const href =
      this.hardDisabled || this.isSoftDisabled
        ? undefined
        : this.href || undefined;
    const active = isButtonRouteActive(
      this.href,
      this.currentHref,
      this.activeMatch,
    );
    const native = this.as !== 'div' && this.as !== 'span';
    const tag =
      this.as === 'div'
        ? literal`div`
        : this.as === 'span'
          ? literal`span`
          : literal`button`;

    const sizeAttr = typeof baseSize === 'string' ? baseSize : 'md';
    const customSizeFlag = typeof baseSize !== 'string';

    if (renderAsLink) {
      return html`${
          responsiveStyleBlock
            ? html`<style>
                ${responsiveStyleBlock}
              </style>`
            : nothing
        }<a
          part="base"
          data-variant=${variant}
          data-intent=${intent}
          data-size=${sizeAttr}
          ?data-custom-size=${customSizeFlag}
          data-density=${baseDensity}
          data-shape=${baseShape}
          data-content-align=${baseContentAlign}
          data-overflow=${baseOverflow}
          data-icon-align=${ifDefined(
            this.iconAlign !== 'center' ? this.iconAlign : undefined,
          )}
          data-text-align=${ifDefined(this.textAlign)}
          data-max-lines=${ifDefined(
            this.maxLines !== undefined ? String(this.maxLines) : undefined,
          )}
          ?data-clamped=${clampedLines !== undefined}
          ?data-multiline=${this.isMultiline}
          ?data-full-width=${baseFullWidth}
          ?data-has-end=${this.hasEndSlot}
          ?data-min-width=${hasMinWidth}
          ?data-mirror-rtl=${this.mirrorIconsInRtl}
          data-dir=${this.resolvedDir}
          dir=${ifDefined(this.rootDir)}
          lang=${ifDefined(this.rootLang)}
          data-hit-area=${ifDefined(hitAreaLen ? effHitPointer : undefined)}
          ?data-custom-intent=${isCustomIntent}
          ?data-inverse=${inverse}
          ?data-dashed=${isDashed}
          ?data-cta=${isCta}
          ?data-attention=${isAttention}
          ?data-gradient-flat=${isGradientFlat}
          data-elevation=${ifDefined(
            variant === 'elevated' ? String(this.elevation) : undefined,
          )}
          data-underline=${ifDefined(
            variant === 'link' ? this.underline : undefined,
          )}
          data-forced-state=${ifDefined(
            this.forcedState && this.forcedState !== 'rest'
              ? this.forcedState
              : undefined,
          )}
          href=${ifDefined(href)}
          hreflang=${ifDefined(this.hrefLang)}
          ping=${ifDefined(this.ping)}
          referrerpolicy=${ifDefined(this.referrerPolicy || undefined)}
          aria-current=${ifDefined(active ? this.ariaCurrentValue : undefined)}
          ?data-active=${active}
          target=${ifDefined(this.target)}
          rel=${ifDefined(
            buttonRel(
              this.rel,
              this.target,
              this.href,
              this.external,
              this.ownerDocument.baseURI,
            ),
          )}
          download=${ifDefined(this.download)}
          role=${ifDefined(href === undefined ? 'link' : undefined)}
          tabindex=${ifDefined(
            this.hardDisabled && !this.focusableWhenDisabled
              ? -1
              : href === undefined
                ? 0
                : undefined,
          )}
          aria-busy=${String(this.busy)}
          data-state=${snapshot.state}
          ?data-loading=${this.busy}
          ?data-spinner-visible=${this.spinnerShown}
          data-spinner-placement=${this.spinnerPlacement ?? 'start'}
          ?data-selected=${this.pressed === true}
          ?data-readonly=${this.readOnly}
          ?data-pressed=${this.press_.pressing}
          @keyup=${this.handleKeyup}
          @pointerdown=${this.handlePointerDown}
          @pointerup=${this.handlePointerUp}
          @pointercancel=${this.handlePointerCancel}
          @pointerleave=${this.handlePointerLeave}
          @pointerenter=${this.handlePointerEnter}
          @pointermove=${this.handlePointerMove}
          @blur=${this.handleBlur}
          aria-disabled=${String(this.blocked)}
          aria-describedby=${ifDefined(
            [
              hasTooltip ? this.tooltipId : '',
              below && this.describeDescription && this.description
                ? `${this.tooltipId}-desc`
                : '',
              reason ? `${this.tooltipId}-reason` : '',
            ]
              .filter(Boolean)
              .join(' ') || undefined,
          )}
          aria-expanded=${ifDefined(
            this.expanded === undefined ? undefined : String(this.expanded),
          )}
          aria-haspopup=${ifDefined(this.hasPopup)}
          aria-keyshortcuts=${ifDefined(shortcut?.aria)}
          aria-label=${ifDefined(label)}
          style=${styleMap(customStyles)}
          ?data-locked=${locked !== undefined}
          @click=${this.handleClick}
          @keydown=${this.handleButtonKeydown}
          @mouseenter=${this.handleTooltipOpen}
          @mouseleave=${this.handleTooltipClose}
          @focusin=${this.handleTooltipOpen}
          @focusout=${this.handleTooltipClose}
          >${contents}${hold}${newTabNode}</a
        >${tooltipNode}${reasonNode}${confirmNode}`;
    }

    return staticHtml`${
      responsiveStyleBlock
        ? html`<style>
            ${responsiveStyleBlock}
          </style>`
        : nothing
    }<${tag}
        part="base"
        type=${ifDefined(native ? 'button' : undefined)}
        role=${ifDefined(native ? undefined : 'button')}
        tabindex=${ifDefined(
          native
            ? undefined
            : this.hardDisabled && !this.focusableWhenDisabled
              ? -1
              : 0,
        )}
        data-variant=${variant}
        data-intent=${intent}
        data-size=${sizeAttr}
        ?data-custom-size=${customSizeFlag}
        data-density=${baseDensity}
        data-shape=${baseShape}
        data-content-align=${baseContentAlign}
        data-overflow=${baseOverflow}
        data-icon-align=${ifDefined(
          this.iconAlign !== 'center' ? this.iconAlign : undefined,
        )}
        data-text-align=${ifDefined(this.textAlign)}
        data-max-lines=${ifDefined(
          this.maxLines !== undefined ? String(this.maxLines) : undefined,
        )}
        ?data-clamped=${clampedLines !== undefined}
        ?data-multiline=${this.isMultiline}
        ?data-full-width=${baseFullWidth}
        ?data-has-end=${this.hasEndSlot}
        ?data-min-width=${hasMinWidth}
        ?data-mirror-rtl=${this.mirrorIconsInRtl}
        data-dir=${this.resolvedDir}
        dir=${ifDefined(this.rootDir)}
        lang=${ifDefined(this.rootLang)}
        data-hit-area=${ifDefined(hitAreaLen ? effHitPointer : undefined)}
        ?data-custom-intent=${isCustomIntent}
        ?data-inverse=${inverse}
        ?data-dashed=${isDashed}
        ?data-cta=${isCta}
        ?data-attention=${isAttention}
        ?data-gradient-flat=${isGradientFlat}
        data-elevation=${ifDefined(
          variant === 'elevated' ? String(this.elevation) : undefined,
        )}
        data-underline=${ifDefined(
          variant === 'link' ? this.underline : undefined,
        )}
        data-forced-state=${ifDefined(
          this.forcedState && this.forcedState !== 'rest'
            ? this.forcedState
            : undefined,
        )}
        ?disabled=${native && this.hardDisabled}
        aria-busy=${String(this.busy)}
        data-state=${snapshot.state}
        ?data-loading=${this.busy}
        ?data-spinner-visible=${this.spinnerShown}
        data-spinner-placement=${this.spinnerPlacement ?? 'start'}
        ?data-selected=${this.pressed === true}
        ?data-readonly=${this.readOnly}
        ?data-pressed=${this.press_.pressing}
        @keyup=${this.handleKeyup}
        @pointerdown=${this.handlePointerDown}
        @pointerup=${this.handlePointerUp}
        @pointercancel=${this.handlePointerCancel}
        @pointerleave=${this.handlePointerLeave}
        @pointerenter=${this.handlePointerEnter}
        @pointermove=${this.handlePointerMove}
        @blur=${this.handleBlur}
        aria-disabled=${String(this.blocked)}
        aria-pressed=${ifDefined(
          this.pressed === undefined ? undefined : String(this.pressed),
        )}
        aria-description=${ifDefined(
          this.descriptionPlacement
            ? undefined
            : this.description?.trim() || undefined,
        )}
        aria-describedby=${ifDefined(
          [
            hasTooltip ? this.tooltipId : '',
            below && this.describeDescription && this.description
              ? `${this.tooltipId}-desc`
              : '',
            reason ? `${this.tooltipId}-reason` : '',
          ]
            .filter(Boolean)
            .join(' ') || undefined,
        )}
        aria-expanded=${ifDefined(
          this.expanded === undefined ? undefined : String(this.expanded),
        )}
        aria-haspopup=${ifDefined(this.hasPopup)}
        aria-keyshortcuts=${ifDefined(shortcut?.aria)}
        aria-label=${ifDefined(label)}
        style=${styleMap(customStyles)}
        ?data-locked=${locked !== undefined}
        @click=${this.handleClick}
        @keydown=${this.handleButtonKeydown}
        @mouseenter=${this.handleTooltipOpen}
        @mouseleave=${this.handleTooltipClose}
        @focusin=${this.handleTooltipOpen}
        @focusout=${this.handleTooltipClose}
      >
        ${contents}${hold}${newTabNode}</${tag}
      >${tooltipNode}${reasonNode}${confirmNode}`;
  }
}

defineWarElement('button', WarButton);
