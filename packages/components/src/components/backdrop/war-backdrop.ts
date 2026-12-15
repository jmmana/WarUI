import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { SWIPE_KEYS, joinParts, mergeBurst } from './backdrop-a11y.js';
import {
  formatBackdropDate,
  formatBackdropNumber,
  formatBackdropQuantity,
  formatIcuPlural,
  toBackdropPseudoLocale,
  truncateBackdropMiddle,
} from './backdrop-i18n.js';
import {
  WAR_BACKDROP_THEMES,
  resolveBackdropTheme,
} from './backdrop-theming.js';
import {
  applyInert,
  findFocusTarget,
  watchRoutes,
} from './backdrop-integration.js';
import {
  WAR_BACKDROP_ALIGNS,
  WAR_BACKDROP_CORNERS,
  WAR_BACKDROP_SWIPES,
  lockScroll,
} from './backdrop-interaction.js';
import {
  DEFAULT_DURATION,
  MAX_DELAY,
  MAX_DURATION,
  WAR_BACKDROP_CAUSES,
  WAR_BACKDROP_LAYERS,
  WAR_BACKDROP_SHAPES,
  WAR_BACKDROP_STACKS,
  WAR_BACKDROP_TRANSITIONS,
  parseBackground,
  parseBlur,
  parseColor,
  parseEasing,
  parseMs,
  parseOpacity,
  parseZIndex,
  spotlightPath,
  toNumber,
  type Hole,
  type WarBackdropLayer,
} from './backdrop-values.js';
import {
  joinStack,
  leaveStack,
  stackPosition,
  stackSize,
} from './backdrop-stack.js';
import { en as backdropEnglish } from '@warlockcode/warui-core/i18n/messages/backdrop';
import { registerMessages } from '../../base/messages.js';

registerMessages('backdrop', 'en', backdropEnglish);

export {
  WAR_BACKDROP_LAYERS,
  type WarBackdropLayer,
} from './backdrop-values.js';

export type WarBackdropCause = (typeof WAR_BACKDROP_CAUSES)[number];
export type WarBackdropState =
  'hidden' | 'pending' | 'opening' | 'open' | 'closing';
export interface WarBackdropEventDetail {
  cause: WarBackdropCause;
}
/** Resolves `true` when the image can be shown. Replaceable for tests. */
export type WarBackdropImageLoader = (url: string) => Promise<boolean>;

type Waiter = { want: boolean; resolve: (done: boolean) => void };
const SCROLL = { capture: true, passive: true } as const;

function edgeOf(
  value: unknown,
): 'start' | 'end' | 'top' | 'bottom' | undefined {
  return enumOr(value, ['start', 'end', 'top', 'bottom'] as const, undefined);
}

/**
 * Dimming layer that covers the page or a container. Decorative by default: the dim layer is `aria-hidden`,
 * it never moves or traps focus and never locks scrolling.
 * @tag war-backdrop
 * @attr {boolean} open - Requests the backdrop to be visible. After `delay` it becomes `opening`, then `open`. A cancelled `war-show` or `war-hide` puts it back.
 * @attr {number} opacity - Dim opacity from 0 to 1 (default 0.5, invalid values fall back, others are clamped). 0 is invisible but still intercepts pointer events.
 * @attr {string} color - Dim colour: a hex, named, functional (`rgb()`, `oklch()`, `color-mix()`) or `var(--token)` colour. Invalid values are ignored and the `--war-backdrop-color` token applies.
 * @attr {number} blur - Blur of the content behind in px (0 to 40). Without `backdrop-filter` support, under `prefers-reduced-transparency` or forced colours the layer gets a more opaque fill instead.
 * @attr {string} background - A `linear|radial|conic-gradient(...)` or an image URL (`https:`, same-origin path or `data:image/*`) that replaces the plain colour. Images load lazily on the first show; a failed image fires `war-background-error` and the colour stays.
 * @attr {string} container - CSS selector (or an element through the property) of an ancestor to cover instead of the viewport. The backdrop must be inside it; a static container becomes `position: relative` while covered and is restored exactly afterwards.
 * @attr {boolean} fixed - Covers the viewport with `position: fixed` (default true). `fixed="false"` uses `position: absolute` in the nearest positioned ancestor. A `container` always uses the absolute mode.
 * @attr {number} z-index - Explicit stacking value; replaces the layer value. The stack position is added to it.
 * @attr {string} layer - Named layer `base|dropdown|sticky|overlay|modal|popover|toast|tooltip` (default `overlay`), read from `--war-z-<layer>`.
 * @attr {string} stack - `shared` (default: only the top-most visible backdrop of the document dims, so overlays never darken twice) or `accumulate` (every backdrop dims, intensities add up).
 * @attr {string} transition - `fade|scale|slide|none` (default `fade`). Instant under `prefers-reduced-motion`.
 * @attr {number} duration - Transition time in ms (0 to 5000, default 200).
 * @attr {string} easing - `linear|ease|ease-in|ease-out|ease-in-out` or `cubic-bezier(...)` (default `ease-out`).
 * @attr {number} delay - Milliseconds to wait before showing; a hide inside the delay cancels the show without events.
 * @attr {number} min-duration - Minimum milliseconds visible once shown; an earlier hide waits for the rest.
 * @attr {string} spotlight - CSS selector (or an element through the property) of a target left uncovered. The hole neither dims nor blocks pointer events.
 * @attr {number} spotlight-padding - Space around the target in px (default 8).
 * @attr {string} spotlight-shape - `rect|rounded|circle` (default `rounded`).
 * @attr {number} spotlight-radius - Corner radius in px for `rounded` (default 8).
 * @attr {boolean} safe-area - Pads the slotted content with the device safe-area insets; the dim itself stays edge to edge.
 * @slot - Optional content (for example a spinner) centred above the dim layer.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-show - Cancelable, before showing (after any delay).
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-shown - After the show transition ended.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-hide - Cancelable, before hiding; cancelling keeps it open.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-hidden - After the hide transition ended.
 * @fires {CustomEvent<{background:string}>} war-background-error - The background image failed to load.
 * @csspart base - Positioned layer.
 * @csspart dim - Dimming, blurring or background layer (`aria-hidden`).
 * @csspart content - Wrapper of the default slot.
 * @cssprop --war-backdrop-color - Dim colour (default `--war-color-scrim`).
 * @cssprop --war-backdrop-blur - Blur radius token used when `blur` is not set.
 * @cssprop --war-backdrop-blur-fallback-opacity - Opacity used when blur is unavailable (default 0.7).
 * @cssprop --war-backdrop-inset-top - Minimum top padding of the content (also `-end`, `-bottom`, `-start`).
 * @cssprop --war-z-overlay - Value of the `overlay` layer (also one token per layer).
 */
export class WarBackdrop extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    opacity: { type: Number },
    color: {},
    blurRadius: { type: Number, attribute: 'blur' },
    background: {},
    container: {},
    fixed: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    zIndex: { type: Number, attribute: 'z-index' },
    layer: {},
    stack: {},
    transition: {},
    duration: { type: Number },
    easing: {},
    delay: { type: Number },
    minDuration: { type: Number, attribute: 'min-duration' },
    spotlight: {},
    spotlightPadding: { type: Number, attribute: 'spotlight-padding' },
    spotlightShape: { attribute: 'spotlight-shape' },
    spotlightRadius: { type: Number, attribute: 'spotlight-radius' },
    safeArea: { type: Boolean, attribute: 'safe-area' },
    dismissOnClick: { type: Boolean, attribute: 'dismiss-on-click' },
    dismissOnEscape: { type: Boolean, attribute: 'dismiss-on-escape' },
    pointer: {},
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    swipe: {},
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    passive: { type: Boolean, reflect: true },
    closeButton: { attribute: 'close-button' },
    closeLabel: { attribute: 'close-label' },
    modal: { type: Boolean, reflect: true },
    messages: { attribute: false },
    pseudo: { type: Boolean, reflect: true },
    locale: { reflect: true },
    textDirection: { attribute: 'direction', reflect: true },
    numberFormat: { attribute: 'number-format' },
    numberingSystem: { attribute: 'numbering-system' },
    eta: {},
    etaMode: { attribute: 'eta-mode' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    amount: { type: Number },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    showCount: { type: Boolean, attribute: 'show-count' },
    maxLabel: { type: Number, attribute: 'max-label' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    size: { reflect: true },
    label: { reflect: true },
    description: { reflect: true },
    textAlt: { attribute: 'text-alt', reflect: true },
    verbosity: { reflect: true },
    motion: { reflect: true },
    trapFocus: { type: Boolean, attribute: 'trap-focus' },
    focusFallback: { attribute: 'focus-fallback' },
    closeHint: { attribute: 'close-hint' },
    hintOpen: { state: true },
    edge: { reflect: true },
    adaptiveDim: { type: Number, attribute: 'adaptive-dim' },
    adaptiveThreshold: { type: Number, attribute: 'adaptive-threshold' },
    tour: { attribute: false },
    tourStep: { type: Number, attribute: 'tour-step' },
    focusContent: { type: Boolean, attribute: 'focus-content' },
    focusTarget: { attribute: 'focus-target' },
    inertPage: { type: Boolean, attribute: 'inert-page' },
    inertScope: { attribute: 'inert-scope' },
    portal: { type: Boolean },
    routeRule: { attribute: 'route-rule' },
    print: { reflect: true },
    lightDim: { state: true },
    loading: { type: Boolean, reflect: true },
    message: {},
    detail: {},
    progress: { type: Number },
    steps: {},
    step: { type: Number },
    cancelAfter: { type: Number, attribute: 'cancel-after' },
    cancelLabel: { attribute: 'cancel-label' },
    timeout: { type: Number },
    errorMessage: { attribute: 'error-message' },
    retryLabel: { attribute: 'retry-label' },
    skeleton: { type: Boolean },
    skeletonLines: { type: Number, attribute: 'skeleton-lines' },
    successDuration: { type: Number, attribute: 'success-duration' },
    busyText: { attribute: 'busy-text' },
    doneText: { attribute: 'done-text' },
    shownProgress: { state: true },
    canCancel: { state: true },
    failed: { state: true },
    succeeded: { state: true },
    liveText: { state: true },
    pendingCount: { state: true },
    align: {},
    passZones: { attribute: 'pass-zones' },
    hoverDismiss: { type: Number, attribute: 'hover-dismiss' },
    propagation: {},
    phase: { state: true },
    hole: { state: true },
    failedImage: { state: true },
    loadedImage: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: contents;
      }
      [part='base'] {
        display: none;
        position: fixed;
        inset: 0;
        overflow: hidden;
        overscroll-behavior: contain;
      }
      [part='base'].through,
      [part='base'].through [part='dim'] {
        pointer-events: none;
      }
      [part='base'].through .close {
        pointer-events: auto;
      }
      [part='base'].align-start [part='content'] {
        justify-items: start;
      }
      [part='base'].align-end [part='content'] {
        justify-items: end;
      }
      [part='base'].align-top [part='content'] {
        align-content: start;
      }
      [part='base'].align-bottom [part='content'] {
        align-content: end;
      }
      [part='content'] {
        overflow: auto;
        overscroll-behavior: contain;
      }
      button:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus-ring, currentColor);
        outline-offset: 2px;
      }
      .hint {
        position: absolute;
        z-index: 2;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        pointer-events: none;
      }
      .hint[hidden] {
        display: none;
      }
      .hint.top-end {
        inset-block-start: 3rem;
        inset-inline-end: 0.5rem;
      }
      .hint.top-start {
        inset-block-start: 3rem;
        inset-inline-start: 0.5rem;
      }
      .hint.bottom-end {
        inset-block-end: 3rem;
        inset-inline-end: 0.5rem;
      }
      .hint.bottom-start {
        inset-block-end: 3rem;
        inset-inline-start: 0.5rem;
      }
      [part='text-alt']:not(.sr) {
        position: absolute;
        inset-block-start: 0.5rem;
        inset-inline-start: 0.5rem;
        color: var(--war-backdrop-foreground, var(--war-color-surface));
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (pointer: coarse) {
        [part='status'] button,
        [part='tour'] button,
        .close {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      @media (forced-colors: active) {
        [part='status'] button,
        [part='tour'] button,
        .close {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
        }
        button:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
        [part='tour'],
        .hint {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        [part='progress'] {
          border: 1px solid CanvasText;
        }
        [part='steps'] li[aria-current='step'] {
          text-decoration: underline;
        }
      }
      .close {
        position: absolute;
        z-index: 1;
        inline-size: 2rem;
        block-size: 2rem;
        border: 0;
        border-radius: 50%;
        cursor: pointer;
        font-size: 1.25rem;
      }
      .close.top-end {
        inset-block-start: 0.5rem;
        inset-inline-end: 0.5rem;
      }
      .close.top-start {
        inset-block-start: 0.5rem;
        inset-inline-start: 0.5rem;
      }
      .close.bottom-end {
        inset-block-end: 0.5rem;
        inset-inline-end: 0.5rem;
      }
      .close.bottom-start {
        inset-block-end: 0.5rem;
        inset-inline-start: 0.5rem;
      }
      [part='status'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        justify-items: center;
        gap: var(--war-backdrop-gap, var(--_gap, var(--war-space-sm)));
        font-family: var(--war-backdrop-font-family, inherit);
        font-size: var(--war-backdrop-font-size, var(--_font, inherit));
        font-weight: var(--war-backdrop-font-weight, inherit);
        font-variant-numeric: var(--war-backdrop-number-variant, tabular-nums);
        color: var(--war-backdrop-foreground, var(--war-color-surface));
        pointer-events: none;
        text-align: center;
      }
      [part='status'] button {
        pointer-events: auto;
        cursor: pointer;
      }
      [part='spinner'] {
        inline-size: var(--war-backdrop-spinner-size, 2rem);
        block-size: var(--war-backdrop-spinner-size, 2rem);
        border: 3px solid var(--war-backdrop-spinner-color, currentColor);
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-backdrop-spin 0.8s linear infinite;
      }
      @keyframes war-backdrop-spin {
        to {
          transform: rotate(360deg);
        }
      }
      [part='success'] {
        font-size: 2rem;
      }
      [part='detail'] {
        font-size: 0.85em;
        opacity: 0.8;
      }
      :host([density='compact']) {
        --_gap: var(--war-space-xs);
        --_pad: var(--war-space-sm);
      }
      :host([density='spacious']) {
        --_gap: var(--war-space-md);
        --_pad: var(--war-space-lg);
      }
      :host([size='sm']) {
        --_font: var(--war-font-size-sm);
      }
      :host([size='lg']) {
        --_font: var(--war-font-size-lg);
      }
      :host([data-war-theme='high-contrast']) [part='dim'] {
        background-image: repeating-linear-gradient(
          45deg,
          var(--war-backdrop-foreground, CanvasText) 0 1px,
          transparent 1px var(--war-backdrop-pattern-size, 8px)
        );
      }
      :host([data-war-theme='high-contrast']) button,
      :host([data-war-theme='high-contrast']) [part='tour'] {
        border: 2px solid var(--war-backdrop-foreground, CanvasText);
      }
      :host([data-war-theme='high-contrast']) button:focus-visible {
        outline-width: 3px;
        outline-offset: 3px;
      }
      [part='status'],
      [part='tour'],
      [part='hint'] {
        writing-mode: var(--_writing-mode, horizontal-tb);
        line-height: var(--war-backdrop-line-height, 1.5);
        overflow-wrap: anywhere;
      }
      :host([writing-mode='vertical-rl']) {
        --_writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) {
        --_writing-mode: vertical-lr;
      }
      [part='message'],
      [part='detail'],
      [part='eta'],
      [part='amount'],
      [part='pending'] {
        unicode-bidi: isolate;
        text-align: start;
      }
      :host(:dir(rtl)) .edge-start [part='content'] {
        animation-name: war-backdrop-edge-end;
      }
      :host(:dir(rtl)) .edge-end [part='content'] {
        animation-name: war-backdrop-edge-start;
      }
      [part='progress'] {
        position: relative;
        display: block;
        inline-size: min(16rem, 80%);
        block-size: var(--war-backdrop-progress-size, 0.5rem);
        border-radius: 999px;
        background: var(--war-backdrop-track, var(--war-color-surface-variant));
        overflow: hidden;
      }
      [part='progress-fill'] {
        display: block;
        block-size: 100%;
        background: var(--war-backdrop-spinner-color, currentColor);
      }
      [part='progress'] .value {
        position: absolute;
        inset-inline: 0;
        inset-block-start: 100%;
        font-size: 0.75rem;
      }
      [part='steps'] {
        display: flex;
        gap: var(--war-space-sm);
        margin: 0;
        padding: 0;
        list-style: none;
        opacity: 0.7;
      }
      [part='steps'] li[aria-current='step'] {
        opacity: 1;
        font-weight: 700;
      }
      [part='steps'] li[data-done] {
        opacity: 0.9;
      }
      [part='skeleton'] {
        display: grid;
        gap: var(--war-space-xs);
        inline-size: min(18rem, 80%);
      }
      [part='skeleton'] .line {
        block-size: 0.75rem;
        border-radius: var(--war-radius-sm);
        background: linear-gradient(
          90deg,
          var(--war-backdrop-track, var(--war-color-surface-variant)),
          var(--war-color-surface),
          var(--war-backdrop-track, var(--war-color-surface-variant))
        );
        background-size: 200% 100%;
        animation: war-backdrop-shimmer 1.2s linear infinite;
      }
      @keyframes war-backdrop-shimmer {
        to {
          background-position: -200% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='spinner'],
        [part='skeleton'] .line {
          animation: none;
        }
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='tour'] {
        position: absolute;
        inset-inline: 0;
        inset-block-end: var(--war-space-md);
        margin-inline: auto;
        inline-size: min(22rem, 90%);
        display: grid;
        gap: var(--war-space-xs);
        padding: var(--war-backdrop-padding, var(--_pad, var(--war-space-md)));
        background: var(
          --war-backdrop-card-background,
          var(--war-color-surface)
        );
        color: var(--war-backdrop-card-foreground, var(--war-color-on-surface));
        border-radius: var(--war-backdrop-radius, var(--war-radius-md));
        box-shadow: var(--war-backdrop-shadow, none);
        font-family: var(--war-backdrop-font-family, inherit);
        pointer-events: auto;
      }
      [part='tour-actions'] {
        display: flex;
        gap: var(--war-space-sm);
        justify-content: flex-end;
      }
      [part='tour-count'] {
        font-size: 0.8em;
        opacity: 0.7;
      }
      .edge-start [part='content'] {
        animation: war-backdrop-edge-start var(--_duration, 200ms) ease-out both;
      }
      .edge-end [part='content'] {
        animation: war-backdrop-edge-end var(--_duration, 200ms) ease-out both;
      }
      .edge-top [part='content'] {
        animation: war-backdrop-edge-top var(--_duration, 200ms) ease-out both;
      }
      .edge-bottom [part='content'] {
        animation: war-backdrop-edge-bottom var(--_duration, 200ms) ease-out
          both;
      }
      @keyframes war-backdrop-edge-start {
        from {
          transform: translateX(-100%);
        }
      }
      @keyframes war-backdrop-edge-end {
        from {
          transform: translateX(100%);
        }
      }
      @keyframes war-backdrop-edge-top {
        from {
          transform: translateY(-100%);
        }
      }
      @keyframes war-backdrop-edge-bottom {
        from {
          transform: translateY(100%);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='content'] {
          animation: none !important;
        }
      }
      @media print {
        [part='base']:not(.print-show) {
          display: none !important;
        }
      }
      [part='base'].absolute {
        position: absolute;
      }
      [part='base'].visible {
        display: block;
      }
      .motion {
        position: absolute;
        inset: 0;
        animation-duration: var(--_duration, 200ms);
        animation-timing-function: var(--_easing, ease-out);
        animation-fill-mode: both;
      }
      .opening .motion {
        animation-name: war-backdrop-in;
      }
      .closing .motion {
        animation-name: war-backdrop-in;
        animation-direction: reverse;
      }
      .scale.opening .motion,
      .scale.closing .motion {
        animation-name: war-backdrop-scale;
      }
      .slide.opening .motion,
      .slide.closing .motion {
        animation-name: war-backdrop-slide;
      }
      .none .motion {
        animation: none;
      }
      @keyframes war-backdrop-in {
        from {
          opacity: 0;
        }
      }
      @keyframes war-backdrop-scale {
        from {
          opacity: 0;
          transform: scale(1.08);
        }
      }
      @keyframes war-backdrop-slide {
        from {
          transform: translateY(-100%);
        }
      }
      [part='dim'] {
        position: absolute;
        inset: 0;
        background-color: var(
          --_color,
          var(--war-backdrop-color, var(--war-color-scrim, oklch(0 0 0)))
        );
        background-image: var(--_image, none);
        background-size: cover;
        background-position: center;
        opacity: var(--_opacity, 0.5);
        transition: opacity var(--_duration, 200ms) var(--_easing, ease-out);
      }
      [part='dim'].covered {
        opacity: 0;
      }
      [part='dim'].blurred {
        backdrop-filter: blur(var(--_blur, var(--war-backdrop-blur, 0px)));
        -webkit-backdrop-filter: blur(
          var(--_blur, var(--war-backdrop-blur, 0px))
        );
      }
      @supports not (
        (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))
      ) {
        [part='dim'].blurred:not(.covered) {
          opacity: max(
            var(--_opacity, 0.5),
            var(--war-backdrop-blur-fallback-opacity, 0.7)
          );
        }
      }
      @media (prefers-reduced-transparency: reduce) {
        [part='dim'].blurred {
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        [part='dim'].blurred:not(.covered) {
          opacity: max(
            var(--_opacity, 0.5),
            var(--war-backdrop-blur-fallback-opacity, 0.7)
          );
        }
      }
      @media (forced-colors: active) {
        [part='dim'] {
          background: Canvas;
          background-image: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          forced-color-adjust: none;
          opacity: 0.8;
        }
      }
      [part='content'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        pointer-events: none;
        padding-block-start: var(--_inset-top, 0px);
        padding-inline-end: var(--_inset-end, 0px);
        padding-block-end: var(--_inset-bottom, 0px);
        padding-inline-start: var(--_inset-start, 0px);
      }
      .safe {
        --_inset-top: max(
          var(--war-backdrop-inset-top, 0px),
          env(safe-area-inset-top, 0px)
        );
        --_inset-end: max(
          var(--war-backdrop-inset-end, 0px),
          env(safe-area-inset-right, 0px)
        );
        --_inset-bottom: max(
          var(--war-backdrop-inset-bottom, 0px),
          env(safe-area-inset-bottom, 0px)
        );
        --_inset-start: max(
          var(--war-backdrop-inset-start, 0px),
          env(safe-area-inset-left, 0px)
        );
      }
      ::slotted(*) {
        pointer-events: auto;
      }
      @media (prefers-reduced-motion: reduce) {
        .motion {
          animation: none;
        }
        [part='dim'] {
          transition: none;
        }
      }
      @media print {
        [part='base'] {
          display: none;
        }
      }
    `,
  ];

  declare open: boolean;
  declare opacity: number;
  declare color: string;
  declare blurRadius: number;
  declare background: string;
  declare container: string | HTMLElement | null | undefined;
  declare fixed: boolean;
  declare zIndex: number | undefined;
  declare layer: string;
  declare stack: string;
  declare transition: string;
  declare duration: number;
  declare easing: string;
  declare delay: number;
  declare minDuration: number;
  declare spotlight: string | HTMLElement | null | undefined;
  declare spotlightPadding: number;
  declare spotlightShape: string;
  declare spotlightRadius: number;
  declare safeArea: boolean;
  declare dismissOnClick: boolean;
  declare dismissOnEscape: boolean;
  declare pointer: string;
  declare lockScroll: boolean;
  declare swipe: string;
  declare swipeThreshold: number;
  declare passive: boolean;
  declare closeButton: string;
  declare closeLabel: string;
  declare modal: boolean;
  declare messages: Readonly<Record<string, string>> | undefined;
  declare pseudo: boolean;
  declare locale: string | undefined;
  declare textDirection: 'auto' | 'ltr' | 'rtl';
  declare numberFormat: 'standard' | 'compact';
  declare numberingSystem: string | undefined;
  declare eta: string | number | Date | undefined;
  declare etaMode: 'absolute' | 'relative';
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare amount: number | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare unitSystem: 'metric' | 'imperial';
  declare showCount: boolean;
  declare maxLabel: number | undefined;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare size: 'sm' | 'md' | 'lg';
  #themeSetByPortal = false;
  #hovered = false;
  #focused = false;
  declare label: string | undefined;
  declare description: string | undefined;
  declare textAlt: 'visible' | 'sr' | undefined;
  declare verbosity: 'off' | 'brief' | 'verbose';
  declare motion: 'auto' | 'reduce' | 'full';
  declare trapFocus: boolean;
  declare focusFallback: string | undefined;
  declare closeHint: string | undefined;
  declare private hintOpen: boolean;
  #burst: string[] = [];
  #changes: string[] = [];
  declare edge: 'start' | 'end' | 'top' | 'bottom' | undefined;
  declare adaptiveDim: number | undefined;
  declare adaptiveThreshold: number;
  declare tour:
    readonly { target: string; title?: string; text?: string }[] | undefined;
  declare tourStep: number;
  declare focusContent: boolean;
  declare focusTarget: string | undefined;
  declare inertPage: boolean;
  declare inertScope: string | undefined;
  declare portal: boolean;
  declare routeRule: 'keep' | 'close';
  declare print: 'hide' | 'show' | undefined;
  declare private lightDim: number | undefined;
  private readonly i18n = new LocalizeController(this);
  #dialogs: HTMLElement[] = [];
  #restoreInert: (() => void) | undefined;
  #unwatchRoute: (() => void) | undefined;
  #marker: Comment | undefined;
  #moving = false;
  declare loading: boolean;
  declare message: string | undefined;
  declare detail: string | undefined;
  declare progress: number | undefined;
  declare steps: string | readonly string[] | undefined;
  declare step: number;
  declare cancelAfter: number | undefined;
  declare cancelLabel: string;
  declare timeout: number | undefined;
  declare errorMessage: string;
  declare retryLabel: string;
  declare skeleton: boolean;
  declare skeletonLines: number;
  declare successDuration: number;
  declare busyText: string | undefined;
  declare doneText: string | undefined;
  declare private shownProgress: number | undefined;
  declare private canCancel: boolean;
  declare private failed: boolean;
  declare private succeeded: boolean;
  declare private liveText: string;
  declare private pendingCount: number;
  #statusTimers: Record<string, ReturnType<typeof setTimeout> | undefined> = {};
  #lastProgressAt = 0;
  #lastAnnounced = '';
  #busyHost: Element | undefined;
  declare align: string;
  declare passZones: string;
  declare hoverDismiss: number;
  declare propagation: string;
  /** Hook asked before a user dismissal; return or resolve `false` to keep the backdrop open. */
  beforeDismiss: (() => boolean | Promise<boolean>) | undefined;
  #release: (() => void) | undefined;
  #origin: Element | null = null;
  #hoverTimer: ReturnType<typeof setTimeout> | undefined;
  #swipeStart: { x: number; y: number } | undefined;
  declare private phase: WarBackdropState;
  declare private hole: Hole | undefined;
  declare private failedImage: string | undefined;
  declare private loadedImage: string | undefined;

  /** Image probe used for lazy loading; replace it to control loading (tests, service workers). */
  imageLoader: (url: string) => Promise<boolean> = (url) =>
    new Promise((resolve) => {
      const image = new (this.ownerDocument.defaultView?.Image ?? Image)();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });

  #wanted = false;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #minTimer: ReturnType<typeof setTimeout> | undefined;
  #shownAt = 0;
  #lastPosition = 0;
  #waiters: Waiter[] = [];
  #positioned: { element: HTMLElement; previous: string } | undefined;
  #observer: ResizeObserver | undefined;
  #measureFrame: number | undefined;
  #requestedImage: string | undefined;

  constructor() {
    super();
    this.open = false;
    this.dismissOnClick = false;
    this.dismissOnEscape = false;
    this.pointer = 'block';
    this.lockScroll = false;
    this.swipe = 'none';
    this.swipeThreshold = 60;
    this.passive = false;
    this.closeButton = '';
    this.closeLabel = '';
    this.modal = false;
    this.pseudo = false;
    this.textDirection = 'auto';
    this.numberFormat = 'standard';
    this.etaMode = 'absolute';
    this.unitSystem = 'metric';
    this.showCount = false;
    this.writingMode = 'horizontal-tb';
    this.theme = 'auto';
    this.density = 'comfortable';
    this.size = 'md';
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.trapFocus = false;
    this.hintOpen = false;
    this.adaptiveThreshold = 40000;
    this.tourStep = 0;
    this.focusContent = false;
    this.inertPage = false;
    this.portal = false;
    this.routeRule = 'keep';
    this.loading = false;
    this.step = 0;
    this.cancelLabel = '';
    this.errorMessage = '';
    this.retryLabel = '';
    this.skeleton = false;
    this.skeletonLines = 3;
    this.successDuration = 800;
    this.canCancel = false;
    this.failed = false;
    this.succeeded = false;
    this.liveText = '';
    this.pendingCount = 0;
    this.align = 'center';
    this.passZones = '';
    this.hoverDismiss = 0;
    this.propagation = 'pass';
    this.opacity = 0.5;
    this.color = '';
    this.blurRadius = 0;
    this.background = '';
    this.fixed = true;
    this.zIndex = undefined;
    this.layer = 'overlay';
    this.stack = 'shared';
    this.transition = 'fade';
    this.duration = DEFAULT_DURATION;
    this.easing = 'ease-out';
    this.delay = 0;
    this.minDuration = 0;
    this.spotlightPadding = 8;
    this.spotlightShape = 'rounded';
    this.spotlightRadius = 8;
    this.safeArea = false;
    this.phase = 'hidden';
    for (const name of ['show', 'shown', 'hide', 'hidden'])
      this.addEventListener(`war-${name}`, (event) => {
        const cause = (event as CustomEvent<WarBackdropEventDetail>).detail
          ?.cause;
        this.#eventLog.push(`${name}:${cause ?? ''}`);
        if (this.#eventLog.length > 50) this.#eventLog.shift();
      });
  }

  #eventLog: string[] = [];

  /** Recent visibility events, newest last (at most 50), for tests and diagnostics. */
  get eventLog(): readonly string[] {
    return [...this.#eventLog];
  }

  /** A snapshot of the state for tests; it does not depend on the markup. */
  getState(): {
    state: string;
    visible: boolean;
    loading: boolean;
    failed: boolean;
    modal: boolean;
  } {
    return {
      state: this.phase,
      visible: this.visible,
      loading: this.loading,
      failed: this.failed,
      modal: this.modal,
    };
  }

  /** Releases listeners, timers and observers now; the element can be attached again later. */
  destroy(): void {
    this.remove();
    this.#eventLog = [];
  }

  /** Lifecycle state: `hidden | pending (waiting for delay) | opening | open | closing`. */
  get state(): WarBackdropState {
    return this.phase;
  }

  /** Whether the layer is currently on screen (opening, open or closing). */
  get visible(): boolean {
    return (
      this.phase === 'opening' ||
      this.phase === 'open' ||
      this.phase === 'closing'
    );
  }

  /** Where the layer sits: the viewport/positioned ancestor (`page`) or a `container`. */
  get scope(): 'page' | 'container' {
    return this.#container() ? 'container' : 'page';
  }

  /** Shows the backdrop. Resolves `true` once fully shown, `false` when cancelled, interrupted or hidden meanwhile. */
  show(): Promise<boolean> {
    return this.#request(true, 'method');
  }

  /** Hides the backdrop. `cause` is validated; resolves `true` once fully hidden, `false` when cancelled or reopened. */
  hide(cause?: WarBackdropCause): Promise<boolean> {
    return this.#request(false, enumOr(cause, WAR_BACKDROP_CAUSES, 'method'));
  }

  /** Re-measures the spotlight target, for example after layout changes the observers cannot see. */
  refresh(): void {
    this.#measure();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.#moving) return;
    this.addEventListener('keydown', this.#onLayerKey);
    this.addEventListener('mouseenter', this.#onHover);
    this.addEventListener('mouseleave', this.#onHover);
    this.addEventListener('focusin', this.#onFocusState);
    this.addEventListener('focusout', this.#onFocusState);
    this.ownerDocument.addEventListener('keydown', this.#onKey);
    this.ownerDocument.addEventListener(
      'war-backdrop-register',
      this.#onRegister,
    );
    this.#unwatchRoute = watchRoutes(this.ownerDocument, () => {
      if (this.routeRule === 'close' && this.visible) void this.hide('route');
    });
    this.#wanted = false;
    if (this.open) void this.#request(true, 'property');
  }

  override disconnectedCallback(): void {
    if (this.#moving) {
      super.disconnectedCallback();
      return;
    }
    this.removeEventListener('keydown', this.#onLayerKey);
    this.removeEventListener('mouseenter', this.#onHover);
    this.removeEventListener('mouseleave', this.#onHover);
    this.removeEventListener('focusin', this.#onFocusState);
    this.removeEventListener('focusout', this.#onFocusState);
    this.ownerDocument.removeEventListener('keydown', this.#onKey);
    this.ownerDocument.removeEventListener(
      'war-backdrop-register',
      this.#onRegister,
    );
    this.#unwatchRoute?.();
    this.#unwatchRoute = undefined;
    this.#restoreInert?.();
    this.#restoreInert = undefined;
    this.#unlock();
    clearTimeout(this.#hoverTimer);
    this.#clearTimers();
    leaveStack(this);
    this.#stopTracking();
    this.#releaseContainer();
    this.phase = 'hidden';
    this.#settle(false, true);
    this.#settle(true, false);
    this.#wanted = false;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('open') && this.isConnected && this.open !== this.#wanted)
      void this.#request(this.open, 'property');
    if (changed.has('background') || changed.has('phase')) this.#loadImage();
    if (changed.has('progress')) this.#throttleProgress();
  }

  protected override updated(changed: PropertyValues): void {
    this.setAttribute('data-state', this.phase);
    for (const el of this.renderRoot.querySelectorAll('[part]'))
      if (!el.hasAttribute('data-testid'))
        el.setAttribute(
          'data-testid',
          `war-backdrop-${el.getAttribute('part')}`,
        );
    this.setAttribute('data-scope', this.scope);
    this.toggleAttribute('data-loading', this.loading);
    this.toggleAttribute('data-failed', this.failed);
    this.toggleAttribute('data-succeeded', this.succeeded);
    this.toggleAttribute('data-modal', this.modal);
    this.toggleAttribute('data-hovered', this.#hovered);
    this.toggleAttribute('data-focused', this.#focused);
    this.toggleAttribute(
      'data-empty',
      !this.querySelector(':scope > *') && !(this.textContent ?? '').trim(),
    );
    if (this.locale && this.getAttribute('lang') !== this.locale)
      this.setAttribute('lang', this.locale);
    if (
      (this.textDirection === 'ltr' || this.textDirection === 'rtl') &&
      this.getAttribute('dir') !== this.textDirection
    )
      this.setAttribute('dir', this.textDirection);
    const theme = enumOr(this.theme, WAR_BACKDROP_THEMES, 'auto');
    if (theme !== 'auto') this.setAttribute('data-war-theme', theme);
    else if (!this.#themeSetByPortal && this.getAttribute('data-war-theme'))
      this.removeAttribute('data-war-theme');
    const active = this.visible;
    if (active) this.#holdContainer();
    else this.#releaseContainer();
    if (
      changed.has('spotlight') ||
      changed.has('spotlightPadding') ||
      changed.has('spotlightShape') ||
      changed.has('spotlightRadius') ||
      changed.has('phase')
    ) {
      if (active && this.spotlight) this.#startTracking();
      else this.#stopTracking();
    }
  }

  // ----- request / transitions -----

  #request(want: boolean, cause: WarBackdropCause): Promise<boolean> {
    const result = new Promise<boolean>((resolve) =>
      this.#waiters.push({ want, resolve }),
    );
    this.#wanted = want;
    this.open = want;
    if (!this.isConnected) {
      if (!want) this.#settle(false, true);
      return result;
    }
    if (want) this.#wantOpen(cause);
    else this.#wantClose(cause);
    return result;
  }

  #wantOpen(cause: WarBackdropCause): void {
    clearTimeout(this.#minTimer);
    this.#minTimer = undefined;
    this.#settle(false, false);
    if (this.phase === 'open') this.#settle(true, true);
    if (this.phase === 'closing') {
      clearTimeout(this.#timer);
      this.#shownAt = Date.now();
      joinStack(this);
      this.#enter('opening', cause);
    } else if (this.phase === 'hidden') {
      const delay = parseMs(this.delay, 0, MAX_DELAY);
      if (delay === 0) this.#begin(cause);
      else {
        this.phase = 'pending';
        this.#timer = setTimeout(() => this.#begin(cause), delay);
      }
    }
  }

  #wantClose(cause: WarBackdropCause): void {
    if (this.phase === 'pending') {
      clearTimeout(this.#timer);
      this.phase = 'hidden';
      this.#settle(true, false);
      this.#settle(false, true);
      return;
    }
    if (this.phase !== 'opening' && this.phase !== 'open') {
      if (this.phase === 'hidden') this.#settle(false, true);
      return;
    }
    clearTimeout(this.#minTimer);
    const minimum = parseMs(this.minDuration, 0, MAX_DELAY);
    const wait = this.#shownAt + minimum - Date.now();
    if (wait > 0) this.#minTimer = setTimeout(() => this.#end(cause), wait);
    else this.#end(cause);
  }

  #begin(cause: WarBackdropCause): void {
    if (!this.emit('show', { cause }, { cancelable: true })) {
      this.phase = 'hidden';
      this.#wanted = false;
      this.open = false;
      this.#settle(true, false);
      return;
    }
    this.#shownAt = Date.now();
    joinStack(this);
    this.#enter('opening', cause);
  }

  #end(cause: WarBackdropCause): void {
    this.#minTimer = undefined;
    if (!this.emit('hide', { cause }, { cancelable: true })) {
      this.#wanted = true;
      this.open = true;
      this.#settle(false, false);
      return;
    }
    this.#lastPosition = Math.max(stackPosition(this), 0);
    leaveStack(this);
    this.#enter('closing', cause);
  }

  /** Runs the `opening`/`closing` phase; the phase ends after the duration, at once under reduced motion. */
  #enter(phase: 'opening' | 'closing', cause: WarBackdropCause): void {
    clearTimeout(this.#timer);
    if (phase === 'opening') {
      this.#origin = this.ownerDocument.activeElement;
      if (this.lockScroll && !this.passive && !this.#release)
        this.#release = lockScroll(this.ownerDocument);
      this.#statusOpen();
      this.#adaptive();
      if (this.tour?.length) this.#stepTour(this.tourStep);
      if (this.portal) this.#moveToBody();
      if (this.inertPage || this.modal)
        this.#restoreInert ??= applyInert(this, this.inertScope);
    } else {
      this.#restoreInert?.();
      this.#restoreInert = undefined;
      this.#unlock();
      this.#statusClose();
    }
    this.phase = phase;
    const ms = this.#motionMs();
    const finish = () => {
      this.#timer = undefined;
      if (phase === 'opening') {
        this.phase = 'open';
        this.emit('shown', { cause });
        this.#note(this.#t('backdropShown').toLowerCase());
        if (this.verbosity === 'verbose') this.#say(this.#t('backdropShown'));
        this.emit('use', { kind: 'show', cause, at: Date.now() });
        this.#handoff();
        this.#settle(true, true);
      } else {
        this.phase = 'hidden';
        const origin = this.#origin;
        this.#origin = null;
        if (
          cause !== 'property' &&
          origin instanceof HTMLElement &&
          origin.isConnected &&
          origin !== this.ownerDocument.body
        )
          origin.focus();
        else if (this.focusFallback) {
          try {
            this.ownerDocument
              .querySelector<HTMLElement>(this.focusFallback)
              ?.focus();
          } catch {
            /* invalid selector: leave focus alone */
          }
        }
        this.emit('hidden', { cause });
        this.#note(this.#t('backdropHidden').toLowerCase());
        if (this.verbosity === 'verbose') this.#say(this.#t('backdropHidden'));
        this.emit('use', { kind: 'hide', cause, at: Date.now() });
        this.#moveBack();
        this.#settle(false, true);
      }
    };
    if (ms === 0) finish();
    else this.#timer = setTimeout(finish, ms);
  }

  readonly #onHover = (event: Event): void => {
    this.#hovered = event.type === 'mouseenter';
    this.toggleAttribute('data-hovered', this.#hovered);
  };

  readonly #onFocusState = (event: Event): void => {
    this.#focused = event.type === 'focusin';
    this.toggleAttribute('data-focused', this.#focused);
  };

  /** Moves the host to the body so no ancestor stacking context can cover it. */
  #moveToBody(): void {
    const body = this.ownerDocument.body;
    if (this.parentElement === body || this.#marker) return;
    const inherited = resolveBackdropTheme(this.parentElement);
    if (inherited && !this.getAttribute('data-war-theme')) {
      this.setAttribute('data-war-theme', inherited);
      this.#themeSetByPortal = true;
    }
    this.#marker = this.ownerDocument.createComment('war-backdrop');
    this.#moving = true;
    try {
      this.parentNode?.insertBefore(this.#marker, this);
      body.append(this);
    } finally {
      this.#moving = false;
    }
  }

  #moveBack(): void {
    const marker = this.#marker;
    if (!marker) return;
    this.#marker = undefined;
    if (this.#themeSetByPortal) {
      this.#themeSetByPortal = false;
      this.removeAttribute('data-war-theme');
    }
    this.#moving = true;
    try {
      if (marker.parentNode) marker.replaceWith(this);
      else marker.remove();
    } finally {
      this.#moving = false;
    }
  }

  #unlock(): void {
    this.#release?.();
    this.#release = undefined;
  }

  /** Every user dismissal goes through the `beforeDismiss` hook, then `hide` (which fires the cancelable `war-hide`). */
  async #dismiss(cause: WarBackdropCause): Promise<void> {
    if (this.passive || (this.phase !== 'open' && this.phase !== 'opening'))
      return;
    if (this.beforeDismiss) {
      let allowed = false;
      try {
        allowed = (await this.beforeDismiss()) !== false;
      } catch {
        allowed = false;
      }
      if (!allowed) {
        this.emit('dismiss-blocked', { cause });
        return;
      }
    }
    const dialog = this.#dialogs.at(-1);
    if (
      dialog?.isConnected &&
      !dialog.dispatchEvent(
        new CustomEvent('war-dialog-dismiss', {
          cancelable: true,
          detail: { cause },
        }),
      )
    ) {
      this.emit('dismiss-blocked', { cause });
      return;
    }
    void this.hide(cause);
  }

  readonly #onRegister = (event: Event): void => {
    const dialog =
      (event as CustomEvent<{ dialog?: HTMLElement }>).detail?.dialog ??
      (event.target as HTMLElement);
    if (dialog instanceof HTMLElement) this.registerDialog(dialog);
  };

  /** Links a dialog to this backdrop: user dismissals first ask the dialog through `war-dialog-dismiss`. */
  registerDialog(dialog: HTMLElement): () => void {
    if (!this.#dialogs.includes(dialog)) this.#dialogs.push(dialog);
    return () => {
      this.#dialogs = this.#dialogs.filter((d) => d !== dialog);
    };
  }

  /** Opens or closes depending on the current state. */
  toggle(): Promise<boolean> {
    return this.open ? this.hide() : this.show();
  }

  #contentArea(): number {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot');
    const el = slot?.assignedElements({ flatten: true })[0];
    const box = el?.getBoundingClientRect();
    return box ? box.width * box.height : 0;
  }

  /** Light dim for large content and none for small content, decided when the layer opens. */
  #adaptive(): void {
    const light = Number(this.adaptiveDim);
    if (!Number.isFinite(light)) {
      this.lightDim = undefined;
      return;
    }
    const big =
      this.#contentArea() >= Math.max(Number(this.adaptiveThreshold) || 0, 0);
    this.lightDim = big ? Math.min(Math.max(light, 0), 1) : 0;
  }

  /** 1-based place in the stack of visible layers, or 0 when hidden. */
  get layerPosition(): number {
    return stackPosition(this) + 1;
  }

  #t(key: string, values?: Record<string, string | number>): string {
    const own = this.messages?.[key];
    const loc = this.i18n.locale;
    let text =
      own !== undefined
        ? formatIcuPlural(own, values ?? {}, loc, (n) => this.#num(n))
        : this.i18n.message(key, values);
    if (this.pseudo)
      text = text === key ? `[!${key}!]` : toBackdropPseudoLocale(text);
    return text;
  }

  /** A number in the element's locale and numbering system. */
  #num(value: number, percent = false): string {
    return formatBackdropNumber(value, {
      locale: this.i18n.locale,
      numberingSystem: this.numberingSystem,
      compact: this.numberFormat === 'compact',
      percent,
    });
  }

  /** Switches language and direction at run time; state and focus are kept. */
  setLocale(locale: string, direction?: 'ltr' | 'rtl' | 'auto'): void {
    this.locale = locale;
    if (direction) this.textDirection = direction;
  }

  /** Plural-aware pending count, such as "2 requests". */
  #pending(count: number): string {
    const one = new Intl.PluralRules(this.i18n.locale).select(count) === 'one';
    return this.#t(one ? 'backdropPendingOne' : 'backdropPendingOther', {
      count: this.#num(count),
    });
  }

  #eta(): string {
    const when = formatBackdropDate(this.eta, {
      locale: this.i18n.locale,
      calendar: this.calendar,
      timeZone: this.timeZone,
      relative: this.etaMode === 'relative',
    });
    return when ? this.#t('backdropEta', { when }) : '';
  }

  /** Shortens a label when `max-label` is set; the full text stays in `title`. */
  #short(label: string): string {
    return this.maxLabel
      ? truncateBackdropMiddle(label, this.maxLabel, this.i18n.locale)
      : label;
  }

  /** Queues a polite message; a burst within 150 ms is spoken once. Never when verbosity is off. */
  #say(text: string): void {
    if (this.verbosity === 'off' || !text) return;
    this.#burst.push(text);
    this.#later(
      'burst',
      () => {
        this.#announce(mergeBurst(this.#burst));
        this.#burst = [];
      },
      150,
    );
  }

  #note(text: string): void {
    this.#changes.push(text);
    if (this.#changes.length > 20) this.#changes.shift();
  }

  /** The layer as readable text: name, state, position, message, progress and step. */
  describe(): string {
    const steps = Array.isArray(this.steps)
      ? this.steps
      : typeof this.steps === 'string'
        ? this.steps.split(',')
        : [];
    return joinParts([
      this.label,
      this.#t('backdropState', {
        state: this.#t(
          this.visible ? 'backdropStateShown' : 'backdropStateHidden',
        ),
      }),
      this.layerPosition
        ? this.#t('backdropPosition', {
            position: this.layerPosition,
            size: stackSize(this.ownerDocument),
          })
        : undefined,
      this.message,
      this.detail,
      typeof this.shownProgress === 'number'
        ? this.#t('backdropProgress', {
            value: this.#num(Math.round(this.shownProgress)),
          })
        : undefined,
      steps.length
        ? this.#t('backdropStepOf', {
            step: this.#num(this.step + 1),
            total: this.#num(steps.length),
          })
        : undefined,
      this.description,
    ]);
  }

  /** What changed since the last request, in words; clears the record and fires `war-change-summary`. */
  describeChanges(): string {
    const label = this.label ?? '';
    const summary = this.#changes.length
      ? this.#t('backdropChanges', { label, changes: this.#changes.join(', ') })
      : this.#t('backdropNoChanges', { label });
    this.#changes = [];
    this.emit('change-summary', { summary });
    return summary;
  }

  readonly #onLayerKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.hintOpen) {
      this.hintOpen = false;
      event.stopPropagation();
      return;
    }
    const keys = SWIPE_KEYS[String(this.swipe)];
    if (keys?.includes(event.key) && !this.passive && event.target !== this) {
      event.preventDefault();
      void this.#dismiss('swipe');
      return;
    }
    if (event.key === 'Tab' && (this.trapFocus || this.modal)) {
      const items = [
        ...this.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
        ),
      ];
      if (!items.length) return;
      const active = this.ownerDocument.activeElement;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  #handoff(): void {
    if (!(this.focusContent || this.modal)) return;
    const target = findFocusTarget(this, this.focusTarget);
    target?.focus({ preventScroll: true });
  }

  /** Walks a data-driven tour: each step spotlights one element. */
  #stepTour(index: number): void {
    const steps = this.tour ?? [];
    if (!steps.length) return;
    const next = Math.min(Math.max(index, 0), steps.length - 1);
    this.tourStep = next;
    this.spotlight = steps[next]!.target;
    this.emit('tour-step', { index: next, total: steps.length });
  }

  nextStep(): void {
    this.#stepTour(this.tourStep + 1);
  }

  prevStep(): void {
    this.#stepTour(this.tourStep - 1);
  }

  /** Ends the tour and hides the backdrop. */
  endTour(): Promise<boolean> {
    this.emit('tour-end', { index: this.tourStep });
    return this.hide();
  }

  readonly #onKey = (event: KeyboardEvent): void => {
    if (
      event.key !== 'Escape' ||
      !(this.dismissOnEscape || this.modal) ||
      event.defaultPrevented
    )
      return;
    if (!this.#isTop() || stackPosition(this) < 0) return;
    void this.#dismiss('escape');
  };

  readonly #onBaseClick = (event: MouseEvent): void => {
    const onDim =
      (event.composedPath()[0] as HTMLElement | undefined)?.getAttribute?.(
        'part',
      ) === 'dim' || event.target === event.currentTarget;
    this.emit('click', {
      target: onDim ? 'dim' : 'content',
      x: event.clientX,
      y: event.clientY,
    });
    this.emit('use', { kind: 'click', cause: 'outside-click', at: Date.now() });
    if (enumOr(this.propagation, ['pass', 'stop'], 'pass') === 'stop')
      event.stopPropagation();
    if (this.passive || this.pointer === 'pass') return;
    if (this.#passThrough(event)) return;
    if (this.dismissOnClick && event.target === event.currentTarget)
      void this.#dismiss('outside-click');
    else if (
      this.dismissOnClick &&
      (event.composedPath()[0] as HTMLElement | undefined)?.getAttribute?.(
        'part',
      ) === 'dim'
    )
      void this.#dismiss('outside-click');
  };

  /** Forwards a click to the page element under a pass-through zone; returns true when it did. */
  #passThrough(event: MouseEvent): boolean {
    const selector = this.passZones.trim();
    if (!selector) return false;
    let hit: Element | undefined;
    try {
      hit = this.ownerDocument
        .elementsFromPoint(event.clientX, event.clientY)
        .find((e) => e !== this && !this.contains(e) && e.matches(selector));
    } catch {
      return false;
    }
    if (!hit) return false;
    this.emit('pass-through', { selector });
    (hit as HTMLElement).click?.();
    return true;
  }

  readonly #onPointerDown = (event: PointerEvent): void => {
    if (enumOr(this.propagation, ['pass', 'stop'], 'pass') === 'stop')
      event.stopPropagation();
    this.#swipeStart = { x: event.clientX, y: event.clientY };
  };

  readonly #onPointerUp = (event: PointerEvent): void => {
    const start = this.#swipeStart;
    this.#swipeStart = undefined;
    const mode = enumOr(this.swipe, WAR_BACKDROP_SWIPES, 'none');
    if (!start || mode === 'none' || this.passive) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const min = Math.max(toNumber(this.swipeThreshold) ?? 60, 1);
    const dir =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? 'right'
          : 'left'
        : dy > 0
          ? 'down'
          : 'up';
    if (
      Math.max(Math.abs(dx), Math.abs(dy)) >= min &&
      (mode === 'any' || mode === dir)
    )
      void this.#dismiss('swipe');
  };

  readonly #onContentLeave = (event: PointerEvent): void => {
    if (
      event.relatedTarget instanceof Node &&
      this.contains(event.relatedTarget)
    )
      return;
    const ms = parseMs(this.hoverDismiss, 0, MAX_DELAY);
    if (ms === 0) return;
    clearTimeout(this.#hoverTimer);
    this.#hoverTimer = setTimeout(() => void this.#dismiss('hover'), ms);
  };

  readonly #onContentEnter = (): void => {
    clearTimeout(this.#hoverTimer);
    this.#hoverTimer = undefined;
  };

  #motionMs(): number {
    if (this.motion === 'reduce') return 0;
    const view = this.ownerDocument.defaultView;
    if (
      this.motion !== 'full' &&
      view?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    )
      return 0;
    if (enumOr(this.transition, WAR_BACKDROP_TRANSITIONS, 'fade') === 'none')
      return 0;
    return parseMs(this.duration, DEFAULT_DURATION, MAX_DURATION);
  }

  #settle(want: boolean, done: boolean): void {
    const rest: Waiter[] = [];
    for (const waiter of this.#waiters) {
      if (waiter.want === want) waiter.resolve(done);
      else rest.push(waiter);
    }
    this.#waiters = rest;
  }

  #later(name: string, run?: () => void, ms = 0): void {
    clearTimeout(this.#statusTimers[name]);
    this.#statusTimers[name] = run ? setTimeout(run, ms) : undefined;
  }

  /** Progress values are rendered at most every 100 ms; the latest value always lands. */
  #throttleProgress(): void {
    const value = this.progress;
    const apply = (): void => {
      this.#lastProgressAt = Date.now();
      this.shownProgress =
        typeof value === 'number' && Number.isFinite(value)
          ? Math.min(Math.max(value, 0), 100)
          : undefined;
    };
    const wait = this.#lastProgressAt + 100 - Date.now();
    if (this.shownProgress === undefined || wait <= 0) {
      this.#later('progress');
      apply();
    } else this.#later('progress', apply, wait);
  }

  /** Starts the cancel and timeout timers, marks the region busy and announces once. */
  #statusOpen(): void {
    this.failed = false;
    this.succeeded = false;
    this.canCancel = false;
    const cancel = parseMs(this.cancelAfter, 0, MAX_DELAY * 6);
    if (cancel) this.#later('cancel', () => (this.canCancel = true), cancel);
    this.#armTimeout();
    const host = this.#container() ?? this.ownerDocument.body;
    if (host && this.loading) {
      this.#busyHost = host;
      host.setAttribute('aria-busy', 'true');
    }
    this.#announce(
      this.message ||
        this.busyText ||
        (this.loading ? this.#t('backdropLoading') : ''),
    );
  }

  #statusClose(): void {
    for (const name of ['cancel', 'timeout', 'success']) this.#later(name);
    this.#busyHost?.removeAttribute('aria-busy');
    this.#busyHost = undefined;
    this.#announce(
      this.loading ? (this.doneText ?? this.#t('backdropFinished')) : '',
    );
  }

  #armTimeout(): void {
    const ms = parseMs(this.timeout, 0, MAX_DELAY * 6);
    this.#later('timeout');
    if (ms)
      this.#later(
        'timeout',
        () => {
          this.failed = true;
          this.emit('timeout', { after: ms });
          this.#announce(this.errorMessage || this.#t('backdropError'));
        },
        ms,
      );
  }

  /** Writes the live region only when the text changed, so repeats are never announced twice. */
  #announce(text: string): void {
    if (text === this.#lastAnnounced) return;
    this.#lastAnnounced = text;
    this.liveText = text;
  }

  /** Retries after a timeout: clears the error, restarts the timer and fires `war-retry`. */
  retry(): void {
    this.failed = false;
    this.#lastAnnounced = '';
    this.emit('retry', {});
    this.#armTimeout();
    this.#announce(this.message || this.busyText || this.#t('backdropLoading'));
  }

  /** Counted loading: the backdrop shows on the first request and hides when every one has ended. */
  get pending(): number {
    return this.pendingCount;
  }

  beginLoading(): number {
    this.pendingCount++;
    this.emit('count-change', { pending: this.pendingCount });
    if (this.pendingCount === 1) void this.show();
    return this.pendingCount;
  }

  endLoading(): number {
    if (this.pendingCount === 0) return 0;
    this.pendingCount--;
    this.emit('count-change', { pending: this.pendingCount });
    if (this.pendingCount === 0) void this.hide();
    return this.pendingCount;
  }

  /** Shows a success mark for `success-duration` ms, then hides. */
  succeed(): Promise<boolean> {
    this.succeeded = true;
    this.failed = false;
    this.#later('timeout');
    this.#announce(this.doneText ?? this.#t('backdropFinished'));
    return new Promise((resolve) => {
      this.#later(
        'success',
        () => {
          void this.hide().then(resolve);
        },
        parseMs(this.successDuration, 800, 10_000),
      );
    });
  }

  #clearTimers(): void {
    for (const name of Object.keys(this.#statusTimers)) this.#later(name);
    this.#busyHost?.removeAttribute('aria-busy');
    clearTimeout(this.#timer);
    clearTimeout(this.#minTimer);
    this.#timer = this.#minTimer = undefined;
  }

  // ----- scope -----

  #container(): HTMLElement | undefined {
    const value = this.container;
    let found: Element | null | undefined;
    if (value instanceof Element) found = value;
    else if (typeof value === 'string' && value.trim()) {
      try {
        found =
          this.parentElement?.closest(value) ??
          (this.getRootNode() as Document | ShadowRoot).querySelector?.(value);
      } catch {
        devWarn('war-backdrop', `invalid container selector "${value}".`);
      }
    }
    if (!(found instanceof HTMLElement)) return undefined;
    if (!found.contains(this)) {
      devWarn(
        'war-backdrop',
        'the container must contain the backdrop; covering the page instead.',
      );
      return undefined;
    }
    return found;
  }

  #holdContainer(): void {
    const element = this.#container();
    if (this.#positioned && this.#positioned.element !== element)
      this.#releaseContainer();
    if (!element || this.#positioned) return;
    const view = this.ownerDocument.defaultView;
    const position = view?.getComputedStyle(element).position;
    if (!position || position === 'static') {
      this.#positioned = { element, previous: element.style.position };
      element.style.position = 'relative';
    }
  }

  #releaseContainer(): void {
    if (!this.#positioned) return;
    const { element, previous } = this.#positioned;
    this.#positioned = undefined;
    if (previous) element.style.position = previous;
    else element.style.removeProperty('position');
  }

  // ----- spotlight -----

  #target(): HTMLElement | undefined {
    const value = this.spotlight;
    if (value instanceof HTMLElement) return value;
    if (typeof value !== 'string' || !value.trim()) return undefined;
    try {
      const root = this.getRootNode() as Document | ShadowRoot;
      return root.querySelector<HTMLElement>(value) ?? undefined;
    } catch {
      devWarn('war-backdrop', `invalid spotlight selector "${value}".`);
      return undefined;
    }
  }

  #startTracking(): void {
    this.#stopTracking();
    const view = this.ownerDocument.defaultView;
    const schedule = () => {
      if (this.#measureFrame !== undefined) return;
      const raf = view?.requestAnimationFrame?.bind(view);
      if (!raf) return this.#measure();
      this.#measureFrame = raf(() => {
        this.#measureFrame = undefined;
        this.#measure();
      });
    };
    view?.addEventListener('resize', schedule);
    view?.addEventListener('scroll', schedule, SCROLL);
    const target = this.#target();
    if (typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver(schedule);
      if (target) this.#observer.observe(target);
      this.#observer.observe(this);
    }
    this.#untrack = () => {
      view?.removeEventListener('resize', schedule);
      view?.removeEventListener('scroll', schedule, SCROLL);
    };
    this.#measure();
  }
  #untrack: (() => void) | undefined;

  #stopTracking(): void {
    this.#untrack?.();
    this.#untrack = undefined;
    this.#observer?.disconnect();
    this.#observer = undefined;
    const view = this.ownerDocument.defaultView;
    if (this.#measureFrame !== undefined)
      view?.cancelAnimationFrame?.(this.#measureFrame);
    this.#measureFrame = undefined;
    if (this.hole) this.hole = undefined;
  }

  #measure(): void {
    const target = this.#target();
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]');
    if (!target || !base || !this.visible) {
      if (this.hole) this.hole = undefined;
      return;
    }
    if (!target.isConnected) {
      this.hole = undefined;
      return;
    }
    const t = target.getBoundingClientRect();
    const b = base.getBoundingClientRect();
    const pad = Math.max(toNumber(this.spotlightPadding) ?? 8, 0);
    const hole = {
      x: t.left - b.left - pad,
      y: t.top - b.top - pad,
      width: t.width + pad * 2,
      height: t.height + pad * 2,
    };
    const old = this.hole;
    if (
      !old ||
      old.x !== hole.x ||
      old.y !== hole.y ||
      old.width !== hole.width ||
      old.height !== hole.height
    )
      this.hole = hole;
  }

  // ----- background image -----

  #loadImage(): void {
    const fill = parseBackground(this.background);
    if (!fill || fill.kind !== 'image' || !this.visible) return;
    if (this.#requestedImage === fill.url) return;
    const url = (this.#requestedImage = fill.url);
    void this.imageLoader(url).then(
      (ok) => this.#imageDone(url, ok),
      () => this.#imageDone(url, false),
    );
  }

  #imageDone(url: string, ok: boolean): void {
    if (this.#requestedImage !== url) return;
    if (ok) {
      this.loadedImage = url;
      this.failedImage = undefined;
    } else {
      this.failedImage = url;
      this.loadedImage = undefined;
      this.emit('background-error', { background: url });
    }
  }

  // ----- render -----

  protected override render() {
    const transition = enumOr(
      this.transition,
      WAR_BACKDROP_TRANSITIONS,
      'fade',
    );
    const layer = enumOr(
      this.layer,
      Object.keys(WAR_BACKDROP_LAYERS) as WarBackdropLayer[],
      'overlay',
    );
    const stack = enumOr(this.stack, WAR_BACKDROP_STACKS, 'shared');
    const explicit = parseZIndex(this.zIndex);
    const position =
      stackPosition(this) >= 0 ? stackPosition(this) : this.#lastPosition;
    const baseZ =
      explicit === undefined
        ? `var(--war-z-${layer}, ${WAR_BACKDROP_LAYERS[layer]})`
        : `${explicit}`;
    const top = this.#isTop();
    const color = parseColor(this.color);
    const blur = parseBlur(this.blurRadius);
    const fill = parseBackground(this.background);
    const image =
      fill?.kind === 'image'
        ? this.loadedImage === fill.url
          ? `url("${fill.url}")`
          : undefined
        : fill?.css;
    const style = styleMap({
      'z-index': `calc(${baseZ} + ${position})`,
      '--_opacity': String(this.lightDim ?? parseOpacity(this.opacity)),
      '--_duration': `${this.#motionMs()}ms`,
      '--_easing': parseEasing(this.easing),
      ...(color ? { '--_color': color } : {}),
      ...(blur > 0 ? { '--_blur': `${blur}px` } : {}),
      ...(image ? { '--_image': image } : {}),
    });
    const classes = [
      this.phase,
      transition,
      this.visible ? 'visible' : '',
      this.scope === 'container' || !this.fixed ? 'absolute' : '',
      this.safeArea ? 'safe' : '',
      edgeOf(this.edge) ? `edge-${edgeOf(this.edge)}` : '',
      this.print === 'show' ? 'print-show' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const dim = [
      blur > 0 ? 'blurred' : '',
      stack === 'shared' && !top ? 'covered' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const clip =
      this.hole && this.spotlight
        ? spotlightPath(
            this.hole,
            enumOr(this.spotlightShape, WAR_BACKDROP_SHAPES, 'rounded'),
            Math.max(toNumber(this.spotlightRadius) ?? 8, 0),
          )
        : undefined;
    const corner = enumOr(this.closeButton, WAR_BACKDROP_CORNERS, undefined);
    const align =
      edgeOf(this.edge) ?? enumOr(this.align, WAR_BACKDROP_ALIGNS, 'center');
    const through = this.passive || this.pointer === 'pass';
    return html`<div
      part="base"
      class=${classes + ` align-${align}${through ? ' through' : ''}`}
      style=${style}
      @click=${this.#onBaseClick}
      @pointerdown=${this.#onPointerDown}
      @pointerup=${this.#onPointerUp}
    >
      <div class="motion">
        <div
          part="dim"
          class=${dim}
          aria-hidden="true"
          style=${clip ? `clip-path: ${clip}` : nothing}
        ></div>
        <div
          part="content"
          role=${this.modal ? 'dialog' : 'group'}
          aria-modal=${this.modal ? 'true' : nothing}
          aria-label=${this.label || nothing}
          aria-describedby=${this.description ? 'desc' : nothing}
          @pointerout=${this.#onContentLeave}
          @pointerover=${this.#onContentEnter}
        >
          <slot></slot>
        </div>
        ${this.#renderStatus()} ${this.#renderTour()}
        ${
          this.description
            ? html`<span id="desc" class="sr">${this.description}</span>`
            : nothing
        }
        ${
          this.textAlt
            ? html`<span
                part="text-alt"
                class=${this.textAlt === 'sr' ? 'sr' : ''}
                >${this.describe()}</span
              >`
            : nothing
        }
        ${
          corner
            ? html`<button
                  part="close"
                  type="button"
                  class=${'close ' + corner}
                  aria-label=${this.closeLabel || this.#t('backdropClose')}
                  aria-describedby=${this.closeHint ? 'hint' : nothing}
                  @mouseenter=${() => (this.hintOpen = true)}
                  @mouseleave=${() => (this.hintOpen = false)}
                  @focus=${() => (this.hintOpen = true)}
                  @blur=${() => (this.hintOpen = false)}
                  @click=${() => void this.#dismiss('close-button')}
                >
                  &times;
                </button>
                ${
                  this.closeHint
                    ? html`<span
                        id="hint"
                        part="hint"
                        role="tooltip"
                        class=${'hint ' + corner}
                        ?hidden=${!this.hintOpen}
                        >${this.closeHint}</span
                      >`
                    : nothing
                }`
            : nothing
        }
      </div>
    </div>`;
  }

  #renderTour() {
    const steps = this.tour ?? [];
    if (!steps.length || !this.visible) return nothing;
    const at = Math.min(Math.max(this.tourStep, 0), steps.length - 1);
    const step = steps[at]!;
    const last = at === steps.length - 1;
    return html`<div part="tour" role="dialog" aria-live="polite">
      ${step.title ? html`<strong part="tour-title">${step.title}</strong>` : nothing}
      ${step.text ? html`<span part="tour-text">${step.text}</span>` : nothing}
      <span part="tour-count"
        >${this.#t('backdropTourStep', { step: this.#num(at + 1), total: this.#num(steps.length) })}</span
      >
      <span part="tour-actions">
        ${
          at > 0
            ? html`<button
                part="tour-back"
                type="button"
                @click=${() => this.prevStep()}
              >
                ${this.#t('backdropTourBack')}
              </button>`
            : nothing
        }
        <button
          part="tour-next"
          type="button"
          @click=${() => (last ? void this.endTour() : this.nextStep())}
        >
          ${this.#t(last ? 'backdropTourDone' : 'backdropTourNext')}
        </button>
      </span>
    </div>`;
  }

  #renderStatus() {
    const steps = (
      Array.isArray(this.steps)
        ? [...(this.steps as readonly string[])]
        : typeof this.steps === 'string'
          ? this.steps.split(',')
          : []
    )
      .map((x) => String(x).trim())
      .filter(Boolean);
    const showStatus =
      this.loading ||
      this.amount !== undefined ||
      (this.eta !== undefined && this.eta !== '') ||
      this.showCount ||
      !!this.message ||
      this.skeleton ||
      steps.length > 0 ||
      this.failed ||
      this.succeeded;
    if (!showStatus && !this.liveText) return nothing;
    const current = Math.min(
      Math.max(Math.floor(this.step) || 0, 0),
      steps.length - 1,
    );
    const progress = this.shownProgress;
    return html`<div part="status" data-failed=${this.failed ? '' : nothing}>
      ${
        this.skeleton
          ? html`<div part="skeleton" aria-hidden="true">
              ${Array.from(
                {
                  length: Math.min(
                    Math.max(Math.floor(this.skeletonLines) || 3, 1),
                    8,
                  ),
                },
                (_, i) =>
                  html`<span
                    class="line"
                    style=${styleMap({ 'inline-size': `${100 - (i % 3) * 20}%` })}
                  ></span>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.succeeded
          ? html`<slot name="success"
              ><span part="success" aria-hidden="true">&#10003;</span></slot
            >`
          : this.failed
            ? html`<slot name="error"
                  ><span part="error"
                    ><bdi
                      >${this.errorMessage || this.#t('backdropError')}</bdi
                    ></span
                  ></slot
                ><button
                  part="retry"
                  type="button"
                  @click=${() => this.retry()}
                >
                  ${this.retryLabel || this.#t('backdropRetry')}
                </button>`
            : this.loading
              ? html`<slot name="spinner"
                  ><span part="spinner" aria-hidden="true"></span
                ></slot>`
              : nothing
      }
      ${
        this.message && !this.failed && !this.succeeded
          ? html`<slot name="message"
              ><span part="message"><bdi>${this.message}</bdi></span></slot
            >`
          : nothing
      }
      ${
        this.detail && !this.failed
          ? html`<span part="detail"><bdi>${this.detail}</bdi></span>`
          : nothing
      }
      ${
        this.eta !== undefined && this.eta !== '' && !this.failed
          ? html`<span part="eta">${this.#eta()}</span>`
          : nothing
      }
      ${
        this.amount !== undefined && Number.isFinite(this.amount)
          ? html`<span part="amount"
              >${formatBackdropQuantity(this.amount, {
                locale: this.i18n.locale,
                currency: this.currency,
                unit: this.unit,
                unitSystem: this.unitSystem,
                numberingSystem: this.numberingSystem,
              })}</span
            >`
          : nothing
      }
      ${
        this.showCount && this.pendingCount > 0
          ? html`<span part="pending"
              >${this.#pending(this.pendingCount)}</span
            >`
          : nothing
      }
      ${
        progress !== undefined && !this.failed
          ? html`<span
              part="progress"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${progress}
              ><span
                part="progress-fill"
                style=${styleMap({ 'inline-size': `${progress}%` })}
              ></span
              ><span class="value">${this.#num(progress, true)}</span></span
            >`
          : nothing
      }
      ${
        steps.length
          ? html`<ol part="steps">
              ${steps.map(
                (label, i) =>
                  html`<li
                    aria-current=${i === current ? 'step' : nothing}
                    data-done=${i < current ? '' : nothing}
                    title=${this.#short(label) !== label ? label : nothing}
                  >
                    <bdi>${this.#short(label)}</bdi>
                  </li>`,
              )}
            </ol>`
          : nothing
      }
      ${
        this.canCancel && !this.failed && !this.succeeded
          ? html`<button
              part="cancel"
              type="button"
              @click=${() => this.emit('cancel', {})}
            >
              ${this.cancelLabel || this.#t('backdropCancel')}
            </button>`
          : nothing
      }
      <span part="live" class="sr" role="status" aria-live="polite"
        >${this.liveText}</span
      >
    </div>`;
  }

  /** Top-most of the stack; a closing backdrop (already off the stack) only dims while nothing else is stacked. */
  #isTop(): boolean {
    const position = stackPosition(this);
    const size = stackSize(this.ownerDocument);
    return position < 0 ? size === 0 : position === size - 1;
  }
}

defineWarElement('backdrop', WarBackdrop);
