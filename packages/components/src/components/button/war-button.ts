import { css, html, type CSSResult, type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  createBooleanOrJsonConverter,
  defaultTrueConverter,
  jsonOrStringConverter,
  optionalBooleanConverter,
} from '../../base/converters.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type { WarAppearance, WarTone } from '../../base/variants.js';
import type {
  BUILTIN_BUTTON_INTENTS,
  ButtonContrastMode,
  WarButtonContrastWarning,
} from './button-colors-base.js';
import type {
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
} from './button-layout.js';
import type {
  ALL_VARIANTS,
  BUTTON_THEMES,
  COLOR_SCHEMES,
  FORCED_STATES,
  LINK_UNDERLINES,
  VISUAL_VARIANTS,
} from './button-options.js';
import type { WarButtonClasses } from './button-parts.js';
import type {
  WarButtonActivateEvent,
  WarButtonStateSnapshot,
} from './button-state.js';
import type {
  WarButtonIgnoredEvent,
  WarButtonPressEvent,
  WarButtonVetoEvent,
} from './button-press.js';
import type {
  WarButtonI18nProvider,
  WarButtonLabels,
} from './button-strings.js';
import { buttonStyles } from './button-styles.js';
import type * as AsChild from './features/as-child.js';
import type * as Click from './features/click.js';
import type * as Element from './features/href.js';
import type * as Intent from './features/intent.js';
import type * as Label from './features/label.js';
import type * as Locale from './features/locale.js';
import type * as RenderContent from './features/render-content.js';
import type * as State from './features/state.js';
import type * as Type from './features/type.js';
import type * as Variant from './features/variant.js';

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

const STABLE_WIDTH_CONVERTER = createBooleanOrJsonConverter(['lock']);
const FULL_WIDTH_CONVERTER = createBooleanOrJsonConverter([], true);
/** What `getState()` reports before any state feature has loaded. */
const IDLE_STATE: WarButtonStateSnapshot = {
  disabled: false,
  softDisabled: false,
  loading: false,
  cooldown: false,
  feedback: undefined,
  readOnly: false,
  selected: false,
  state: 'idle',
  spinnerVisible: false,
};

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
  /**
   * Every function of the button, loaded when its trigger is used: a property
   * that differs from its default, a listener for one of its events, an
   * ancestor that matches its context, or development mode. `button/full`
   * loads all of them.
   */
  static override features = defineFeatures({
    configProvider: {
      props: [],
      context: 'war-config-provider,war-ui-config,[data-war-density]',
      load: () => import('./features/config-provider.js'),
    },
    state: {
      props: ['requestedState'],
      load: () => import('./features/state.js'),
    },
    stateChange: {
      props: [],
      events: ['war-before-state-change', 'war-state-change'],
      load: () => import('./features/state-change.js'),
    },
    variant: {
      props: { variant: undefined, appearance: undefined },
      load: () => import('./features/variant.js'),
    },
    elevation: {
      props: { elevation: 1 },
      load: () => import('./features/elevation.js'),
    },
    underline: {
      props: { underline: 'always' },
      load: () => import('./features/underline.js'),
    },
    intent: {
      props: { intent: undefined, tone: undefined },
      load: () => import('./features/intent.js'),
    },
    theme: {
      props: { theme: undefined, colorScheme: undefined, onThemeChange: undefined },
      events: ['war-theme-change'],
      context: '[data-war-theme],[data-theme],.dark',
      load: () => import('./features/theme.js'),
    },
    inverse: {
      props: { inverse: undefined },
      context: '[data-war-inverse],[data-war-surface],war-card[inverse]',
      load: () => import('./features/inverse.js'),
    },
    color: {
      props: {
        customColor: undefined,
        labelColor: undefined,
        contrastMode: 'auto',
        gradientFrom: undefined,
        gradientTo: undefined,
        gradientAngle: 135,
      },
      load: () => import('./features/color.js'),
    },
    dashed: { props: ['dashed'], load: () => import('./features/dashed.js') },
    cta: {
      props: ['cta', 'attention'],
      load: () => import('./features/cta.js'),
    },
    motion: {
      props: { motion: undefined },
      load: () => import('./features/motion.js'),
    },
    forcedColors: {
      props: ['forcedColors'],
      load: () => import('./features/forced-colors.js'),
    },
    unstyled: {
      props: ['unstyled', 'keepFocusRing'],
      load: () => import('./features/unstyled.js'),
    },
    forcedState: {
      props: { forcedState: undefined },
      load: () => import('./features/forced-state.js'),
    },
    size: { props: ['size'], load: () => import('./features/size.js') },
    density: {
      props: ['density'],
      load: () => import('./features/density.js'),
    },
    shape: { props: ['shape'], load: () => import('./features/shape.js') },
    fullWidth: {
      props: { fullWidth: undefined, block: false },
      load: () => import('./features/full-width.js'),
    },
    contentAlign: {
      props: ['contentAlign'],
      load: () => import('./features/content-align.js'),
    },
    overflow: {
      props: ['overflow', 'maxLines', 'labelLines'],
      load: () => import('./features/overflow.js'),
    },
    responsive: {
      props: { responsive: 'viewport', containerName: undefined },
      load: () => import('./features/responsive.js'),
    },
    iconSize: {
      props: ['iconSize'],
      load: () => import('./features/icon-size.js'),
    },
    iconGap: {
      props: ['iconGap'],
      load: () => import('./features/icon-gap.js'),
    },
    fluid: { props: ['fluid'], load: () => import('./features/fluid.js') },
    selfAlign: {
      props: ['selfAlign'],
      load: () => import('./features/self-align.js'),
    },
    minWidth: {
      props: ['minWidth', 'maxWidth'],
      load: () => import('./features/min-width.js'),
    },
    textAlign: {
      props: ['textAlign'],
      load: () => import('./features/text-align.js'),
    },
    iconAlign: {
      props: { iconAlign: 'center' },
      load: () => import('./features/icon-align.js'),
    },
    mirrorIconsInRtl: {
      props: ['mirrorIconsInRtl'],
      load: () => import('./features/mirror-icons-in-rtl.js'),
    },
    hitArea: {
      props: ['hitArea', 'hitAreaPointer'],
      load: () => import('./features/hit-area.js'),
    },
    stableWidth: {
      props: ['stableWidth'],
      load: () => import('./features/stable-width.js'),
    },
    truncateTooltip: {
      props: ['truncateTooltip'],
      load: () => import('./features/truncate-tooltip.js'),
    },
    loading: {
      props: {
        loading: false,
        labelWhileLoading: undefined,
        loadingText: undefined,
        preserveWidth: true,
        spinnerPlacement: undefined,
        spinnerDelay: 0,
        spinnerMinDuration: 0,
        isPending: false,
      },
      load: () => import('./features/loading.js'),
    },
    disabled: {
      props: {
        disabled: false,
        softDisabled: false,
        focusableWhenDisabled: false,
        isDisabledByForm: false,
      },
      load: () => import('./features/disabled.js'),
    },
    disabledReason: {
      props: ['disabledReason'],
      load: () => import('./features/disabled-reason.js'),
    },
    readOnly: {
      props: ['readOnly'],
      load: () => import('./features/read-only.js'),
    },
    focusFallback: {
      props: ['focusFallback'],
      load: () => import('./features/focus-fallback.js'),
    },
    click: {
      props: { onActivate: undefined, doubleClickGuard: 0, throttleMs: 0 },
      events: ['war-click', 'war-activate'],
      load: () => import('./features/click.js'),
    },
    pressEvents: {
      props: [
        'onPressStart',
        'onPressUp',
        'onPressEnd',
        'onPressCancel',
        'onPressChange',
      ],
      events: [
        'war-press-start',
        'war-press-up',
        'war-press-cancel',
        'war-press-end',
      ],
      load: () => import('./features/press-events.js'),
    },
    longPressMs: {
      props: { longPressMs: 0, onLongPress: undefined },
      events: ['war-long-press'],
      load: () => import('./features/long-press-ms.js'),
    },
    holdToConfirmMs: {
      props: {
        holdToConfirmMs: 0,
        onHoldProgress: undefined,
        onHoldConfirm: undefined,
        onHoldCancel: undefined,
      },
      events: ['war-hold-confirm'],
      load: () => import('./features/hold-to-confirm-ms.js'),
    },
    confirmMode: {
      props: ['confirmMode'],
      load: () => import('./features/confirm-mode.js'),
    },
    debounceMs: {
      props: { debounceMs: 0 },
      load: () => import('./features/debounce-ms.js'),
    },
    onBeforeActivate: {
      props: ['onBeforeActivate', 'onActivateVetoed'],
      events: ['war-activate-vetoed'],
      load: () => import('./features/on-before-activate.js'),
    },
    haptic: { props: ['haptic'], load: () => import('./features/haptic.js') },
    ripple: { props: ['ripple'], load: () => import('./features/ripple.js') },
    rearmOnReenter: {
      props: ['rearmOnReenter'],
      load: () => import('./features/rearm-on-reenter.js'),
    },
    cooldownMs: {
      props: { cooldownMs: 0 },
      load: () => import('./features/cooldown-ms.js'),
    },
    feedback: {
      props: {
        successText: undefined,
        errorText: undefined,
        feedbackDuration: 2000,
      },
      load: () => import('./features/feedback.js'),
    },
    copyText: {
      props: ['copyText'],
      events: ['war-copy', 'war-copyerror'],
      load: () => import('./features/copy-text.js'),
    },
    deferAction: {
      props: ['deferAction'],
      load: () => import('./features/defer-action.js'),
    },
    announceLoaded: {
      props: ['announceLoaded'],
      load: () => import('./features/announce-loaded.js'),
    },
    propagation: {
      props: { propagation: 'bubble' },
      load: () => import('./features/propagation.js'),
    },
    type: {
      props: { type: 'button' },
      context: '[form]',
      load: () => import('./features/type.js'),
    },
    submitGuard: {
      props: ['submitGuard'],
      load: () => import('./features/submit-guard.js'),
    },
    pendingOnSubmit: {
      props: ['pendingOnSubmit'],
      load: () => import('./features/pending-on-submit.js'),
    },
    pressed: {
      props: {
        pressed: undefined,
        toggleable: false,
        selected: undefined,
        controlled: false,
      },
      load: () => import('./features/pressed.js'),
    },
    hasPopup: {
      props: { hasPopup: undefined, expanded: undefined },
      load: () => import('./features/has-popup.js'),
    },
    popupId: {
      props: ['popupId'],
      load: () => import('./features/popup-id.js'),
    },
    icon: {
      props: ['icon', 'iconStart', 'iconEnd', 'startIcon'],
      load: () => import('./features/icon.js'),
    },
    intentIcon: {
      props: ['intentIcon'],
      load: () => import('./features/intent-icon.js'),
    },
    iconStates: {
      props: ['iconStates', 'iconPressed'],
      load: () => import('./features/icon-states.js'),
    },
    iconLoader: {
      props: ['iconLoader'],
      load: () => import('./features/icon-loader.js'),
    },
    iconClass: {
      props: ['iconClass'],
      load: () => import('./features/icon-class.js'),
    },
    iconSprite: {
      props: ['iconSprite'],
      load: () => import('./features/icon-sprite.js'),
    },
    avatar: {
      props: ['avatarSrc', 'avatarName'],
      load: () => import('./features/avatar.js'),
    },
    image: { props: ['imageSrc'], load: () => import('./features/image.js') },
    description: {
      props: ['description', 'descriptionPlacement'],
      load: () => import('./features/description.js'),
    },
    shortcut: {
      props: ['shortcut'],
      load: () => import('./features/shortcut.js'),
    },
    badge: { props: ['badge'], load: () => import('./features/badge.js') },
    dot: { props: ['dot'], load: () => import('./features/dot.js') },
    caret: { props: ['caret'], load: () => import('./features/caret.js') },
    announceChanges: {
      props: ['announceChanges'],
      load: () => import('./features/announce-changes.js'),
    },
    iconOnly: {
      props: ['iconOnly'],
      load: () => import('./features/icon-only.js'),
    },
    newTabIndicator: {
      props: ['newTabIndicator'],
      load: () => import('./features/new-tab-indicator.js'),
    },
    label: {
      props: { label: '', labelWhileLoading: undefined },
      context: '[aria-label],[aria-labelledby]',
      load: () => import('./features/label.js'),
    },
    isolateLabel: {
      props: { isolateLabel: true },
      load: () => import('./features/isolate-label.js'),
    },
    sanitizeBidi: {
      props: { sanitizeBidi: 'off' },
      load: () => import('./features/sanitize-bidi.js'),
    },
    renderContent: {
      props: ['renderContent'],
      load: () => import('./features/render-content.js'),
    },
    href: { props: ['href'], load: () => import('./features/href.js') },
    navigate: {
      props: ['navigate'],
      load: () => import('./features/navigate.js'),
    },
    as: { props: ['as'], load: () => import('./features/as.js') },
    asChild: {
      props: ['asChild'],
      load: () => import('./features/as-child.js'),
    },
    locale: { props: ['locale'], load: () => import('./features/locale.js') },
    dir: {
      props: ['autoDirFromLocale', 'hostDir'],
      context: '[dir]',
      load: () => import('./features/dir.js'),
    },
    testId: { props: ['testId'], load: () => import('./features/test-id.js') },
    classes: {
      props: ['classes'],
      load: () => import('./features/classes.js'),
    },
    textOrientation: {
      props: ['textOrientation'],
      load: () => import('./features/text-orientation.js'),
    },
    perfMarks: {
      props: ['perfMarks'],
      load: () => import('./features/perf-marks.js'),
    },
    controlRef: {
      props: ['controlRef'],
      load: () => import('./features/control-ref.js'),
    },
    development: {
      props: [],
      development: true,
      load: () => import('./features/development.js'),
    },
  });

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

  static override properties = {
    variant: { reflect: true },
    intent: { reflect: true },
    customColor: { attribute: 'custom-color', reflect: true },
    labelColor: { attribute: 'label-color', reflect: true },
    contrastMode: { attribute: 'contrast-mode', reflect: true },
    inverse: {
      converter: optionalBooleanConverter,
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
      converter: jsonOrStringConverter,
    },
    density: {
      reflect: true,
      converter: jsonOrStringConverter,
    },
    shape: {
      reflect: true,
      converter: jsonOrStringConverter,
    },
    iconSize: { attribute: 'icon-size', reflect: true },
    fluid: { type: Boolean, reflect: true },
    selfAlign: { attribute: 'self-align', reflect: true },
    minWidth: { attribute: 'min-width', reflect: true },
    maxWidth: { attribute: 'max-width', reflect: true },
    overflow: {
      reflect: true,
      converter: jsonOrStringConverter,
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
      converter: jsonOrStringConverter,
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
      converter: STABLE_WIDTH_CONVERTER,
    },
    tone: { reflect: true },
    appearance: { reflect: true },
    fullWidth: {
      attribute: 'full-width',
      reflect: true,
      converter: FULL_WIDTH_CONVERTER,
    },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    loading: { type: Boolean, reflect: true },
    labelWhileLoading: { attribute: 'label-while-loading' },
    loadingText: { attribute: 'loading-text' },
    preserveWidth: {
      attribute: 'preserve-width',
      converter: defaultTrueConverter,
    },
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
      converter: optionalBooleanConverter,
    },
    description: { reflect: true },
    icon: { reflect: true },
    iconPosition: { attribute: 'icon-position', reflect: true },
    iconStart: { attribute: 'icon-start', reflect: true },
    iconEnd: { attribute: 'icon-end', reflect: true },
    iconDecorative: {
      attribute: 'icon-decorative',
      converter: defaultTrueConverter,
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
      converter: defaultTrueConverter,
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
      converter: defaultTrueConverter,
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
      converter: optionalBooleanConverter,
    },
    hasPopup: { attribute: 'has-popup' },
    labelLines: { type: Number, attribute: 'label-lines' },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    announceThrottleMs: { type: Number, attribute: 'announce-throttle-ms' },
    announcePoliteness: { attribute: 'announce-politeness' },
    renderContent: { attribute: false },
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
      converter: defaultTrueConverter,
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
    isPending: { state: true },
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
      converter: defaultTrueConverter,
    },
    popupId: { attribute: 'controls' },
    onThemeChange: { attribute: false },
    isDisabledByForm: { state: true },
    requestedState: { state: true },
    hostDir: { attribute: 'dir' },
  };

  static override styles: CSSResultGroup = css`
    @layer war.base, war.components;
    @layer war.components {
      ${WarElement.styles as CSSResult}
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
  declare successText: string | undefined;
  /** Overrides individual catalogue strings; beats every provider. */
  declare labels: WarButtonLabels | undefined;
  /** Classes merged onto the internal parts. */
  declare classes: WarButtonClasses | undefined;
  /** Drops every library style; behaviour and ARIA stay. */
  declare unstyled: boolean;
  /** Keeps a focus ring while unstyled. */
  declare keepFocusRing: boolean;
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
  declare errorText: string | ((error: unknown) => string) | undefined;
  /** Milliseconds before success or error resets; `0` persists. */
  declare feedbackDuration: number;
  /** Activation handler; returning a promise shows the loading state. */
  declare onActivate: ((event: WarButtonActivateEvent) => unknown) | undefined;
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
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare fullWidth: boolean | WarButtonBreakpointMap<boolean> | undefined;
  declare iconOnly: boolean;
  declare label: string;
  declare loading: boolean;
  declare labelWhileLoading: string | undefined;
  declare loadingText: string | undefined;
  declare preserveWidth: boolean;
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
  onPressedChange?: (pressed: boolean) => void;
  onOverflowChange?: (truncated: boolean) => void;
  onContrastWarning?: (warning: WarButtonContrastWarning) => void;
  onDevWarning?: (warning: WarButtonDevWarning) => void;
  declare private isPending: boolean;
  declare private isDisabledByForm: boolean;
  declare private requestedState: 'idle' | 'loading' | 'success' | 'error' | undefined;
  /** The host `dir` attribute, observed so a direction set later loads the dir feature. */
  declare private hostDir: string | undefined;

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
    this.toggleable = false;
    this.controlled = false;
    this.readOnly = false;
    this.spinnerDelay = 0;
    this.spinnerMinDuration = 0;
    this.autoLoading = true;
    this.pendingPolicy = 'ignore';
    this.feedbackDuration = 2000;
    this.isPending = false;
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
    this.haptic = false;
    this.rearmOnReenter = false;
    this.submitGuard = false;
    this.allowKeyRepeat = false;
    this.confirmText = 'Confirm?';
    this.confirmMessage = 'Are you sure?';
    this.cancelText = 'Cancel';
    this.propagation = 'bubble';
    this.asChild = false;
    this.newTabIndicator = false;
    this.newTabText = 'opens in a new tab';
    this.activeMatch = 'exact';
    this.ariaCurrentValue = 'page';
    this.formNoValidate = false;
    this.pendingOnSubmit = false;
    this.a11yWarnings = true;
    this.isDisabledByForm = false;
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
    return this.feature<typeof Variant>('variant')?.resolveVariant(this) ?? 'solid';
  }

  /** Resolved semantic intent after custom registration, legacy tone/variant mapping, and fallback. */
  get resolvedIntent(): string {
    return this.feature<typeof Intent>('intent')?.resolveIntent(this) ?? 'primary';
  }

  /** `locale` when valid, otherwise the inherited `lang`. */
  get resolvedLocale(): string | undefined {
    return this.feature<typeof Locale>('locale')?.resolveLocale(this);
  }

  /** The form owner: the `form` attribute target or the closest form. */
  get form(): HTMLFormElement | null {
    return this.feature<typeof Type>('type')?.getForm(this) ?? this.closest('form');
  }

  /**
   * Records that a disabled fieldset or form disables the button.
   * @exception Core exception: the browser reads form-associated callbacks from the prototype when the element is defined and calls it synchronously, so it cannot be added by a lazy module.
   */
  formDisabledCallback(disabled: boolean): void {
    this.isDisabledByForm = disabled;
  }

  /** Clicks the element that carries the button semantics. */
  override click(): void {
    (this.feature<typeof AsChild>('asChild')?.getControl(this) ?? this.renderRoot?.querySelector<HTMLElement>('[part=base]'))?.click();
  }

  /** The element that carries the button semantics. */
  get control(): HTMLElement | null {
    return (
      this.feature<typeof AsChild>('asChild')?.getControl(this) ??
      this.renderRoot?.querySelector<HTMLElement>('[part=base]') ??
      null
    );
  }

  /** Serialisable snapshot of the current interaction state. */
  getState(): WarButtonStateSnapshot {
    return this.feature<typeof State>('state')?.getState(this) ?? { ...IDLE_STATE };
  }

  /** Moves to a state programmatically; returns false when vetoed. */
  setState(state: 'idle' | 'loading' | 'success' | 'error'): boolean {
    return (
      this.feature<typeof State>('state')?.setState(this, state) ??
      ((this.requestedState = state), true)
    );
  }

  /** Cancels timers and pending work and returns to idle. */
  reset(): void {
    this.feature<typeof State>('state')?.applyReset(this);
  }

  /** Activates through every guard; resolves whether the action ran at once. */
  async activate(): Promise<boolean> {
    return (await loadFeature<typeof Click>(this, 'click'))?.handleActivateRequest(this) ?? false;
  }

  /** Reproduces the full press lifecycle, then activates. */
  async press(): Promise<boolean> {
    return (await loadFeature<typeof Click>(this, 'click'))?.handlePressRequest(this) ?? false;
  }

  override render() {
    const contents =
      this.feature<typeof RenderContent>('renderContent')?.render(this) ??
      html`${this.renderFeature('loading')}<span part="start"
          ><slot name="start"
            >${this.renderFeature('avatar')}${this.renderFeature('image')}${this.renderFeature('iconSprite')}${this.renderFeature('icon', 'start')}${this.renderFeature('intentIcon')}</slot
          ></span
        ><span part="text"
          ><span part="label" dir="auto" data-isolate
            >${this.feature<typeof Label>('label')?.renderBody(this) ?? html`<slot name="label"><slot></slot></slot>`}</span
          ><slot name="description">${this.renderFeature('description')}</slot></span
        ><span part="end"
          >${this.renderFeature('icon', 'end')}<slot name="end"></slot></span
        ><slot name="shortcut">${this.renderFeature('shortcut')}</slot
        ><slot name="badge">${this.renderFeature('badge')}</slot
        >${this.renderFeature('dot')}${this.renderFeature('caret')}`;
    const extras = html`${this.renderFeature('holdToConfirmMs')}${this.renderFeature('newTabIndicator')}`;
    const tail = html`${this.renderFeature('truncateTooltip')}${this.renderFeature('disabledReason')}${this.renderFeature('confirmMode')}`;
    return (
      this.feature<typeof AsChild>('asChild')?.render(this) ??
      this.feature<typeof Element>('href')?.render(this, contents, extras, tail) ??
      this.feature<typeof Element>('as')?.render(this, contents, extras, tail) ??
      html`${this.renderFeature('responsive')}<button
          part="base"
          type="button"
          data-variant="solid"
          data-intent="primary"
          data-size="md"
          data-density="comfortable"
          data-shape="default"
          data-content-align="center"
          data-overflow="visible"
          data-dir="ltr"
          data-state="idle"
          data-spinner-placement="start"
          aria-busy="false"
          aria-disabled="false"
        >
          ${contents}${extras}</button
        >${tail}`
    );
  }
}

defineWarElement('button', WarButton);
