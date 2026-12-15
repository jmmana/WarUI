import {
  isFullyObscured,
  obscureShift,
  type WarToasterObscureStrategy,
} from './toast-focus.js';
import {
  resolveToastLayout,
  type WarToasterResponsiveRule,
} from './toast-responsive.js';
import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import {
  getToastTransition,
  resolveToastKeyframes,
  type WarToastDirection,
} from './toast-transitions.js';
import { ref } from 'lit/directives/ref.js';
import { repeat } from 'lit/directives/repeat.js';
import { literal, html as shtml, unsafeStatic } from 'lit/static-html.js';
import { relativeTimeLabel, shouldMirrorIcon } from './toast-i18n.js';
import { warnToast } from './toast-warnings.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { formatMessage, type Message } from '@warlockcode/warui-core';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToastAnnouncement } from './toast-announce.js';
import {
  createToaster,
  type WarToastAction,
  type WarToastActionDismiss,
  type WarToastActionDuration,
  type WarToastActionHelpers,
  type WarToastCloseButton,
  type WarToastRenderContext,
  type WarToasterStore,
  type WarToasterConfig,
  type WarToastOverflow,
  type WarToastSnapshot,
  type WarToastType,
} from './toast-store.js';
import { en as toastEnglish } from '@warlockcode/warui-core/i18n/messages/toast';
import { registerMessages } from '../../base/messages.js';

registerMessages('toast', 'en', toastEnglish);

export type WarToasterPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'middle-start'
  | 'middle-center'
  | 'middle-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

export type WarToasterDurationByType = Partial<Record<WarToastType, number>>;
export type WarToasterQueueOverflow = WarToastOverflow;
export type WarToasterActionDismiss = WarToastActionDismiss;
export type WarToasterActionDuration = WarToastActionDuration;
export type WarToasterCloseButton = WarToastCloseButton;
export type WarToasterActionLayout = 'inline' | 'stacked';
export type WarToasterProgress = 'none' | 'bar' | 'ring' | 'text';
export type WarToasterStackOrder = 'auto' | 'newest-top' | 'newest-bottom';
export type WarToasterPauseScope = 'toast' | 'region';
export type WarToasterTimerStart = 'visible' | 'enqueued';
export type WarToasterTransition = 'slide' | 'fade' | 'scale' | 'none';
export type WarToasterMotion = 'system' | 'reduce' | 'full';
export type WarToasterSize = 'sm' | 'md' | 'lg';
export type WarToasterDensity = 'compact' | 'comfortable' | 'spacious';
export type WarToasterSwipeDirection = 'left' | 'right' | 'up' | 'down';
export type WarToasterPoliteness = Partial<
  Record<WarToastType, 'polite' | 'assertive'>
>;
/** Extra class names for the elements inside each toast. */
export type WarToasterClassNames = Partial<
  Record<'toast' | 'title' | 'description' | 'action' | 'close', string>
>;

interface Swipe {
  id: string;
  x: number;
  y: number;
  at: number;
  direction?: WarToasterSwipeDirection;
}

interface ActionState {
  confirm?: string;
  busy?: string;
  failed?: string;
}

const ACCENTS: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
  A: 'Á',
  E: 'É',
  I: 'Í',
  O: 'Ó',
  U: 'Ú',
  C: 'Ç',
  N: 'Ñ',
  Y: 'Ý',
};

/** Accents letters, keeps `{placeholders}` intact and adds about 30% length. */
export function pseudoLocalize(text: string): string {
  const body = text.replace(/\{[\w-]+\}|[A-Za-z]/g, (m) =>
    m.length > 1 ? m : (ACCENTS[m] ?? m),
  );
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

const icons: Record<WarToastType, string> = {
  neutral: '',
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  error: '✕',
  loading: '◌',
};

/**
 * Applies declarations through the CSSOM. A `style` attribute written from
 * markup is blocked by a strict Content-Security-Policy; this is not.
 */
function setStyles(element: HTMLElement, declarations: string): void {
  if (element.style.cssText !== declarations)
    element.style.cssText = declarations;
}

/**
 * Region that renders the toasts created with `toast()`.
 *
 * @tag war-toaster
 *
 * @fires {CustomEvent<{id:string,reason:string}>} war-toast-removed - A toast left the region.
 * @fires {CustomEvent<{id:string,action:string,data:unknown}>} war-toast-action - An action is about to run; `preventDefault()` blocks it.
 * @fires {CustomEvent<{id:string,phase:string,direction:string,distance:number}>} war-toast-swipe - Swipe progress; `preventDefault()` on `start` blocks it.
 * @csspart region - The list landmark.
 * @csspart severity - The type name, when `severity-label` is set.
 * @csspart toast - One toast; carries `data-type`, `data-state` and `data-toast-id`.
 * @csspart title - The message.
 * @csspart avatar - Image or Node before the text.
 * @csspart expand - Show more or less control for clamped text.
 * @csspart task-progress - Determinate task progress.
 * @csspart description - The secondary text.
 * @csspart action - The action button or link.
 * @fires {CustomEvent<{theme:string}>} war-toast-theme-resolved - The theme in effect changed (for example the system switched to dark).
 * @fires {CustomEvent<{text:string,politeness:string,at:number,toastId?:string}>} war-toast-announce - Text was written to a live region.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-sanitized - HTML content lost pieces to the allowlist.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-sanitize-error - A custom sanitizer failed; the text is shown.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-sanitize-missing - HTML mode was asked without a sanitizer; text is shown.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-blocked-url - An action link used a blocked scheme.
 * @csspart close - The close button.
 * @csspart progress - The countdown indicator.
 * @csspart input - The reply field.
 * @csspart error - Why an action or reply failed.
 * @csspart queued - How many toasts are waiting.
 * @cssprop --war-toaster-offset - Distance from the viewport edges.
 * @cssprop --war-toaster-offset-block - Distance from the top or bottom edge.
 * @cssprop --war-toaster-offset-inline - Distance from the side edges.
 * @cssprop --war-toaster-gap - Space between toasts.
 * @cssprop --war-toaster-safe-area-block - Overrides the device safe area, top or bottom.
 * @cssprop --war-toaster-z-index - Stacking level.
 * @cssprop --war-toast-bg - Toast background.
 * @cssprop --war-toast-fg - Toast text color.
 * @cssprop --war-toast-accent - Border and icon color; per type as `--war-toast-error-accent`.
 * @cssprop --war-toast-radius - Corner radius.
 * @cssprop --war-toast-padding - Inner space.
 * @cssprop --war-toast-shadow - Elevation.
 * @cssprop --war-toast-font-family - Font.
 * @cssprop --war-toast-title-font-weight - Title weight.
 * @cssprop --war-toast-description-font-size - Description size.
 * @cssprop --war-toast-duration-enter - Enter transition time.
 * @cssprop --war-toast-duration-exit - Exit transition time.
 * @cssprop --war-toast-easing-enter - Enter curve.
 * @cssprop --war-toast-easing-exit - Exit curve.
 * @cssprop --war-toast-focus-ring-color - Focus outline color.
 */
export class WarToaster extends WarElement {
  static override properties = {
    toasterId: { type: String, attribute: 'toaster-id' },
    position: { type: String, reflect: true },
    maxVisible: { type: Number, attribute: 'max-visible' },
    defaultDuration: { type: Number, attribute: 'default-duration' },
    durationByType: { attribute: false },
    queueOverflow: { type: String, attribute: 'queue-overflow' },
    dedupeWindow: { type: Number, attribute: 'dedupe-window' },
    groupThreshold: { type: Number, attribute: 'group-threshold' },
    groupSummary: { type: String, attribute: 'group-summary' },
    hookTimeout: { type: Number, attribute: 'hook-timeout' },
    noPauseOnHover: { type: Boolean, attribute: 'no-pause-on-hover' },
    noPauseOnFocus: { type: Boolean, attribute: 'no-pause-on-focus' },
    noPauseOnPageHidden: {
      type: Boolean,
      attribute: 'no-pause-on-page-hidden',
    },
    closeButton: { type: String, attribute: 'close-button' },
    actionLayout: { type: String, attribute: 'action-layout', reflect: true },
    actionDismiss: { type: String, attribute: 'action-dismiss' },
    actionDuration: { type: String, attribute: 'action-duration' },
    dismissOnClick: { type: Boolean, attribute: 'dismiss-on-click' },
    clickThrough: { type: Boolean, attribute: 'click-through', reflect: true },
    progress: { type: String },
    pauseOnBlur: { type: Boolean, attribute: 'pause-on-blur' },
    pauseScope: { type: String, attribute: 'pause-scope' },
    hotkey: { type: String },
    regionLabel: { type: String, attribute: 'region-label' },
    responsive: { attribute: false },
    portalTarget: { attribute: false },
    disablePortal: { type: Boolean, attribute: 'disable-portal' },
    breakpoints: { attribute: false },
    fullWidthBelow: { type: Number, attribute: 'full-width-below' },
    stackOrder: { type: String, attribute: 'stack-order' },
    collapsed: { type: Boolean, reflect: true },
    contained: { type: Boolean, reflect: true },
    topLayer: { type: Boolean, attribute: 'top-layer', reflect: true },
    counterMax: { type: Number, attribute: 'counter-max' },
    minDuration: { type: Number, attribute: 'min-duration' },
    maxDuration: { type: Number, attribute: 'max-duration' },
    readingSpeed: { type: Number, attribute: 'reading-speed' },
    durationScale: { type: Number, attribute: 'duration-scale' },
    timerStart: { type: String, attribute: 'timer-start' },
    bypassPriority: { type: Number, attribute: 'bypass-priority' },
    maxQueued: { type: Number, attribute: 'max-queued' },
    maxMessageLength: { type: Number, attribute: 'max-message-length' },
    normalizeText: { type: Boolean, attribute: 'normalize-text' },
    messages: { attribute: false },
    pseudo: { type: Boolean, attribute: 'pseudo', reflect: true },
    transition: { type: String, reflect: true },
    reorderTransition: {
      attribute: 'reorder-transition',
      converter: (value: string | null) => value !== 'false' && value !== 'off',
    },
    reorderDuration: { type: Number, attribute: 'reorder-duration' },
    swipeDismissAlternative: {
      attribute: 'swipe-dismiss-alternative',
      converter: (value: string | null) => value !== 'false' && value !== 'off',
    },
    styleStrategy: { type: String, attribute: 'style-strategy' },
    nonce: { type: String },
    styleHref: { type: String, attribute: 'style-href' },
    avoidFocusObscuring: {
      attribute: 'avoid-focus-obscuring',
      converter: (value: string | null) => value !== 'false' && value !== 'off',
    },
    obscureStrategy: { type: String, attribute: 'obscure-strategy' },
    reorderEasing: { type: String, attribute: 'reorder-easing' },
    exitTransition: {
      type: String,
      attribute: 'exit-transition',
      reflect: true,
    },
    enterDuration: { type: Number, attribute: 'enter-duration' },
    exitDuration: { type: Number, attribute: 'exit-duration' },
    motion: { type: String, reflect: true },
    reducedMotion: { type: String, attribute: 'reduced-motion' },
    reducedMotionDurationMultiplier: {
      type: Number,
      attribute: 'reduced-motion-duration-multiplier',
    },
    swipe: { type: Boolean, reflect: true },
    swipeDirections: { type: String, attribute: 'swipe-directions' },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    swipeVelocity: { type: Number, attribute: 'swipe-velocity' },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    severityLabel: { type: Boolean, attribute: 'severity-label' },
    liveRegions: { type: String, attribute: 'live-regions' },
    announceSeverity: { type: Boolean, attribute: 'announce-severity' },
    minAnnounceGap: { type: Number, attribute: 'min-announce-gap' },
    batchThreshold: { type: Number, attribute: 'batch-threshold' },
    batchTemplate: { type: String, attribute: 'batch-template' },
    liveUsed: { state: true },
    theme: { type: String, reflect: true },
    progressDirection: { type: String, attribute: 'progress-direction' },
    progressAxis: { type: String, attribute: 'progress-axis' },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    textOrientation: {
      type: String,
      attribute: 'text-orientation',
      reflect: true,
    },
    relativeTimeRefresh: { type: Number, attribute: 'relative-time-refresh' },
    themeTransition: {
      type: Boolean,
      attribute: 'theme-transition',
      reflect: true,
    },
    politenessMap: { attribute: false },
    classNames: { attribute: false },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      /* Author CSS outside these layers always wins, whatever its specificity. */
      @layer warui.reset, warui.structural, warui.theme, warui.components;
      @layer warui.components {
        :host {
          --_block: calc(
            var(
                --war-toaster-offset-block,
                var(--war-toaster-offset, var(--war-space-md))
              ) +
              var(
                --war-toaster-safe-area-block,
                env(safe-area-inset-bottom, 0px)
              )
          );
          --_inline: var(
            --war-toaster-offset-inline,
            var(--war-toaster-offset, var(--war-space-md))
          );
          position: fixed;
          z-index: var(--war-toaster-z-index, 1100);
          inset-block-end: var(--_block);
          inset-inline-end: var(--_inline);
          inline-size: min(24rem, calc(100vw - 2 * var(--war-space-md)));
          pointer-events: none;
        }
        :host([position^='top']) {
          --_block: calc(
            var(
                --war-toaster-offset-block,
                var(--war-toaster-offset, var(--war-space-md))
              ) +
              var(--war-toaster-safe-area-block, env(safe-area-inset-top, 0px))
          );
          inset-block: var(--_block) auto;
        }
        :host([position^='middle']) {
          inset-block: 50% auto;
          translate: 0 -50%;
        }
        :host([position$='start']) {
          inset-inline: var(--_inline) auto;
        }
        :host([position$='center']) {
          inset-inline: 0;
          margin-inline: auto;
        }
        :host([contained]) {
          position: absolute;
          inline-size: min(24rem, calc(100% - 2 * var(--war-space-md)));
        }
        :host(:popover-open) {
          position: fixed;
          inset: auto;
          inset-block-end: var(--_block);
          inset-inline-end: var(--_inline);
          margin: 0;
          padding: 0;
          border: 0;
          background: transparent;
          overflow: visible;
        }
        [part='region'] {
          display: flex;
          flex-direction: column;
          gap: var(--war-toaster-gap, var(--war-space-sm));
        }
        :host([collapsed]) [part='region']:not(:hover, :focus-within) {
          display: grid;
          gap: 0;
        }
        :host([collapsed])
          [part='region']:not(:hover, :focus-within)
          [part~='toast'] {
          grid-area: 1 / 1;
          translate: 0 calc(var(--depth) * -0.6rem);
          scale: calc(1 - var(--depth) * 0.05) 1;
          z-index: calc(10 - var(--depth));
        }
        :host([click-through]) [part~='toast'] {
          pointer-events: none;
        }
        :host([click-through]) :is(button, input) {
          pointer-events: auto;
        }
        .live {
          position: absolute;
          inline-size: 1px;
          block-size: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
        [data-headless] {
          background: none;
          border: 0;
          padding: 0;
          box-shadow: none;
          display: block;
        }
        [part='header'],
        [part='footer'] {
          font-size: var(--war-font-size-sm);
        }
        .actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: var(--war-space-sm);
        }
        :host([action-layout='stacked']) .actions {
          flex-direction: column;
          align-items: stretch;
        }
        [data-variant='primary'] {
          background: var(--war-color-on-surface);
          color: var(--war-color-surface);
        }
        [data-variant='secondary'] {
          border-color: transparent;
          text-decoration: underline;
        }
        [data-variant='danger'] {
          color: var(--war-color-danger);
        }
        [part='error'] {
          color: var(--war-color-danger);
          font-size: var(--war-font-size-sm);
        }
        form {
          display: flex;
          flex-wrap: wrap;
          gap: var(--war-space-sm);
          margin-block-start: var(--war-space-sm);
        }
        [part='input'] {
          flex: 1;
          min-inline-size: 8rem;
          font: inherit;
          color: inherit;
          background: var(--war-color-surface);
          border: var(--war-border-width) solid currentColor;
          border-radius: var(--war-radius-md);
          padding-inline: var(--war-space-sm);
        }
        [data-close='hover']:not(:hover, :focus-within) [part='close'] {
          opacity: 0;
        }
        [part='title'],
        [part='description'] {
          overflow-wrap: anywhere;
          min-inline-size: 0;
        }
        [part='region']:lang(ja),
        [part='region']:lang(zh),
        [part='region']:lang(ko) {
          line-break: strict;
          word-break: keep-all;
        }
        [part='progress'] {
          font-size: var(--war-font-size-sm);
        }
        [data-progress='bar'] {
          position: absolute;
          inset-inline-start: 0;
          inset-block-end: 0;
          block-size: 0.25rem;
          background: var(--tone);
        }
        [data-progress='bar'][data-axis='physical'] {
          inset-inline-start: auto;
          left: 0;
        }
        :host([writing-mode='vertical-rl']) [part='region'],
        [data-writing-mode='vertical-rl'] {
          writing-mode: vertical-rl;
        }
        :host([writing-mode='vertical-lr']) [part='region'],
        [data-writing-mode='vertical-lr'] {
          writing-mode: vertical-lr;
        }
        [data-writing-mode='horizontal-tb'] {
          writing-mode: horizontal-tb;
        }
        :host([text-orientation='upright']) [part='region'],
        [data-text-orientation='upright'] {
          text-orientation: upright;
        }
        [part='icon'][data-mirror] {
          scale: -1 1;
        }
        [part='timestamp'] {
          display: block;
          font-size: var(--war-font-size-sm);
          opacity: 0.75;
        }
        [data-progress='ring'] {
          inline-size: 1rem;
          block-size: 1rem;
          border-radius: 50%;
          background: conic-gradient(
            var(--tone) calc(var(--left) * 1%),
            transparent 0
          );
          flex: none;
        }
        [data-paused][part='progress'] {
          opacity: 0.45;
        }
        [part~='toast'] {
          --_x: 0px;
          --_y: 0.5rem;
          --_scale: 1;
          pointer-events: auto;
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: var(--war-space-sm);
          transition:
            opacity var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            translate var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            scale var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease);
        }
        :host(:not([unstyled])) [part~='toast'] {
          --tone: var(--war-toast-accent, var(--war-color-on-surface));
          padding: var(--war-toast-padding, var(--war-space-md));
          font-family: var(--war-toast-font-family, inherit);
          background: var(--war-toast-bg, var(--war-color-surface));
          color: var(--war-toast-fg, var(--war-color-on-surface));
          border: var(--war-border-width) solid var(--tone);
          border-inline-start-width: 0.3rem;
          border-radius: var(--war-toast-radius, var(--war-radius-md));
          box-shadow: var(--war-toast-shadow, var(--war-elevation-md));
        }
        :host(:not([unstyled])) [data-type='info'] {
          --tone: var(--war-toast-info-accent, var(--war-color-info));
        }
        :host(:not([unstyled])) [data-type='success'] {
          --tone: var(--war-toast-success-accent, var(--war-color-success));
        }
        :host(:not([unstyled])) [data-type='warning'] {
          --tone: var(--war-toast-warning-accent, var(--war-color-warning));
        }
        :host(:not([unstyled])) [data-type='error'] {
          --tone: var(--war-toast-error-accent, var(--war-color-danger));
        }
        [data-variant-style='subtle'] {
          background: color-mix(
            in srgb,
            var(--tone) 12%,
            var(--war-color-surface)
          );
          border-color: transparent;
        }
        [data-variant-style='outlined'] {
          background: transparent;
          box-shadow: none;
        }
        [data-variant-style='filled'] {
          background: var(--tone);
          color: var(--war-color-surface);
        }
        [part='avatar'] {
          flex: none;
          inline-size: 2rem;
          block-size: 2rem;
          border-radius: 50%;
          object-fit: cover;
          overflow: hidden;
        }
        [data-lines]:not([data-expanded]) [part='description'] {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          overflow: hidden;
          -webkit-line-clamp: var(--_lines);
          line-clamp: var(--_lines);
        }
        [data-lines='1'] {
          --_lines: 1;
        }
        [data-lines='2'] {
          --_lines: 2;
        }
        [data-lines='3'] {
          --_lines: 3;
        }
        [data-lines='4'] {
          --_lines: 4;
        }
        [data-lines='5'] {
          --_lines: 5;
        }
        [data-lines='6'] {
          --_lines: 6;
        }
        [part='expand'] {
          margin-block-start: var(--war-space-xs, 0.25rem);
        }
        [part='task-progress'] {
          display: block;
          inline-size: 100%;
          block-size: 0.375rem;
          margin-block-start: var(--war-space-xs, 0.25rem);
          accent-color: var(--tone);
        }
        [part='title'] {
          font-weight: var(--war-toast-title-font-weight, inherit);
        }
        :host([size='sm']) [part~='toast'] {
          font-size: var(--war-font-size-sm);
        }
        :host([size='lg']) [part~='toast'] {
          font-size: var(--war-font-size-lg, 1.125rem);
        }
        :host([size='lg']) {
          inline-size: min(30rem, calc(100vw - 2 * var(--war-space-md)));
        }
        :host([size='sm']) {
          inline-size: min(18rem, calc(100vw - 2 * var(--war-space-md)));
        }
        :host([density='compact']:not([unstyled])) [part~='toast'] {
          padding: var(--war-space-xs, 0.25rem) var(--war-space-sm);
        }
        :host([density='spacious']:not([unstyled])) [part~='toast'] {
          padding: var(--war-space-lg, 1.5rem);
        }
        :host([data-avoid='flip'][position^='bottom']) {
          inset-block: var(--_block) auto;
          inset-block-end: auto;
        }
        :host([data-avoid='flip'][position^='top']) {
          inset-block: auto var(--_block);
        }
        :host(:not([data-avoid])) {
          translate: 0 var(--war-toaster-avoid-shift, 0px);
        }
        :host([data-full-width]) {
          inline-size: calc(
            100vw - 2 *
              var(
                --war-toaster-offset-inline,
                var(--war-toaster-offset, var(--war-space-md))
              )
          );
          inset-inline: var(--_inline) auto;
        }
        :host([position^='top']) [part~='toast'] {
          --_y: -0.5rem;
        }
        :host([position$='end']) [part~='toast'] {
          --_x: 100%;
          --_y: 0px;
        }
        :host([position$='start']) [part~='toast'] {
          --_x: -100%;
          --_y: 0px;
        }
        :host([position$='end']) [part~='toast']:dir(rtl) {
          --_x: -100%;
        }
        :host([position$='start']) [part~='toast']:dir(rtl) {
          --_x: 100%;
        }
        :host([theme-transition]) [part~='toast'] {
          transition:
            opacity var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            translate var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            scale var(--war-toast-duration-enter, 150ms)
              var(--war-toast-easing-enter, ease),
            background-color var(--war-toast-duration-theme, 200ms) ease,
            color var(--war-toast-duration-theme, 200ms) ease,
            border-color var(--war-toast-duration-theme, 200ms) ease;
        }
        :host([transition='fade']) [part~='toast'],
        :host([transition='scale']) [part~='toast'],
        :host([transition='none']) [part~='toast'] {
          --_x: 0px;
          --_y: 0px;
        }
        :host([transition='scale']) [part~='toast'] {
          --_scale: 0.8;
        }
        [data-state='exiting'] {
          opacity: 0;
          translate: var(--_x) var(--_y);
          scale: var(--_scale);
          transition-duration: var(--war-toast-duration-exit, 150ms);
          transition-timing-function: var(--war-toast-easing-exit, ease);
        }
        :host([exit-transition='fade']) [data-state='exiting'] {
          translate: none;
          scale: 1;
        }
        :host([exit-transition='scale']) [data-state='exiting'] {
          translate: none;
          scale: 0.8;
        }
        @starting-style {
          [part~='toast'] {
            opacity: 0;
            translate: var(--_x) var(--_y);
            scale: var(--_scale);
          }
        }
        [data-state='entering'],
        [data-state='exiting'] {
          will-change: var(--war-toast-will-change, transform, opacity);
        }
        :host([show-layers]) [data-state='entering'],
        :host([show-layers]) [data-state='exiting'] {
          outline: 1px dashed var(--war-color-focus);
        }
        :host([data-custom-transition]) [part~='toast'] {
          transition: none;
          --_x: 0px;
          --_y: 0px;
        }
        :host([data-custom-transition]) [data-state='exiting'] {
          opacity: 1;
        }
        :host([transition='none']) [part~='toast'],
        :host([motion='reduce']) [part~='toast'] {
          transition: none;
        }
        :host([swipe]) [part~='toast'] {
          touch-action: none;
        }
        [part~='toast'][data-swiping] {
          transition: none;
        }
        :focus-visible {
          outline: 2px solid
            var(--war-toast-focus-ring-color, var(--war-color-focus));
          outline-offset: 2px;
        }
        @media (forced-colors: active) {
          [part~='toast'] {
            border: 2px solid CanvasText;
          }
        }
        [part='icon'] {
          color: var(--tone);
        }
        [data-type='loading'] [part='icon'] {
          display: inline-block;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to {
            rotate: 360deg;
          }
        }
        .body {
          flex: 1;
          min-inline-size: 0;
          overflow-wrap: anywhere;
        }
        [part='description'] {
          font-size: var(
            --war-toast-description-font-size,
            var(--war-font-size-sm)
          );
        }
        .severity {
          font-weight: bold;
          margin-inline-end: 0.25em;
        }
        button,
        a[part='action'] {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          padding-inline: var(--war-space-sm);
          box-sizing: border-box;
          font: inherit;
          color: inherit;
          background: transparent;
          border: var(--war-border-width) solid currentColor;
          border-radius: var(--war-radius-md);
          cursor: pointer;
          min-block-size: 1.75rem;
          min-inline-size: 1.75rem;
        }
        [part='close'] {
          border-color: transparent;
        }
        :host([swipe])
          [data-close='hover']:not(:hover, :focus-within)
          [part='close'] {
          opacity: 1;
        }
        @media (pointer: coarse) {
          button,
          a[part='action'] {
            min-block-size: var(--war-toast-touch-target, 2.75rem);
            min-inline-size: var(--war-toast-touch-target, 2.75rem);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion='full'])) [part~='toast'],
          :host(:not([motion='full'])) [data-type='loading'] [part='icon'] {
            transition: none;
            animation: none;
          }
        }
      }
    `,
  ];

  declare toasterId: string;
  declare position: WarToasterPosition;
  declare maxVisible: number | undefined;
  declare defaultDuration: number | undefined;
  declare durationByType: WarToasterDurationByType | undefined;
  declare queueOverflow: WarToasterQueueOverflow | undefined;
  declare dedupeWindow: number | undefined;
  /** Toasts per groupId from which they merge into one summary toast (0 = off). */
  declare groupThreshold: number | undefined;
  /** Summary text; `{count}` and `{group}` are replaced. */
  declare groupSummary: string | undefined;
  private readonly expandedGroups = new Set<string>();

  expandGroup(groupId: string, expanded = true): void {
    if (expanded === this.expandedGroups.has(groupId)) return;
    if (expanded) this.expandedGroups.add(groupId);
    else this.expandedGroups.delete(groupId);
    const count = (this.bound?.getSnapshot() ?? []).filter(
      (toast) => toast.groupId === groupId && toast.state !== 'queued',
    ).length;
    this.dispatchEvent(
      new CustomEvent('war-toaster-group-change', {
        bubbles: true,
        composed: true,
        detail: { groupId, expanded, count },
      }),
    );
    this.requestUpdate();
  }

  private renderGroupSummary(
    groupId: string,
    members: readonly WarToastSnapshot[],
  ) {
    const template = this.groupSummary ?? '{count} new {group}';
    const text = template
      .replace('{count}', String(members.length))
      .replace('{group}', groupId);
    return html`<div
      part="toast summary"
      data-type="neutral"
      data-group=${groupId}
      role="status"
    >
      <span part="message">${text}</span>
      <button
        part="action"
        type="button"
        aria-expanded="false"
        @click=${() => this.expandGroup(groupId)}
      >
        ${this.messages?.['toastGroupExpand'] ? this.text('toastGroupExpand') : 'Show'}
      </button>
      <button
        part="close"
        type="button"
        aria-label=${this.text('toastClose')}
        @click=${() => {
          for (const member of members) this.close(member.id, 'user');
        }}
      >
        ×
      </button>
    </div>`;
  }
  declare hookTimeout: number | undefined;
  declare noPauseOnHover: boolean;
  declare noPauseOnFocus: boolean;
  declare noPauseOnPageHidden: boolean;

  declare closeButton: WarToasterCloseButton;
  declare actionLayout: WarToasterActionLayout;
  declare actionDismiss: WarToasterActionDismiss;
  declare actionDuration: WarToasterActionDuration | undefined;
  declare dismissOnClick: boolean;
  declare clickThrough: boolean;
  declare progress: WarToasterProgress;
  declare pauseOnBlur: boolean;
  declare pauseScope: WarToasterPauseScope;
  declare hotkey: string | null | undefined;
  declare regionLabel: string | undefined;
  /** Per-breakpoint overrides (position, maxVisible, width) merged smallest to largest. */
  /** Where the region is mounted: an element, a selector or a function; body by default when set but unresolvable. */
  declare portalTarget: Element | string | (() => Element | null) | undefined;
  declare disablePortal: boolean;
  private portalling = false;
  declare responsive: Record<string, WarToasterResponsiveRule> | undefined;
  declare breakpoints: Record<string, number> | undefined;
  /** Below this viewport width toasts span the full width minus the offsets. */
  declare fullWidthBelow: number | undefined;
  private viewportWidth = 0;
  private baseRule:
    { position: WarToasterPosition; applied?: WarToasterPosition } | undefined;
  private effectiveMax: number | undefined;
  declare stackOrder: WarToasterStackOrder;
  declare collapsed: boolean;
  declare contained: boolean;
  declare topLayer: boolean;
  declare counterMax: number;
  declare minDuration: number | undefined;
  declare maxDuration: number | undefined;
  declare readingSpeed: number | undefined;
  declare durationScale: number | undefined;
  declare timerStart: WarToasterTimerStart | undefined;
  declare bypassPriority: number | undefined;

  declare maxQueued: number | undefined;
  declare maxMessageLength: number | undefined;
  declare normalizeText: boolean | undefined;
  /** Replaces built-in strings by key; values may be plural or select messages. */
  declare messages: Readonly<Record<string, Message>> | undefined;
  /** Accents and stretches every built-in string to expose layout limits. */
  declare pseudo: boolean;
  declare transition: WarToasterTransition | (string & {});
  /** Siblings glide into place when a toast is added or removed (transform only). */
  declare reorderTransition: boolean;
  /** Reorder time in ms; `--war-toast-duration-reorder` overrides it. */
  declare reorderDuration: number | undefined;
  /** Keep the focused element from being fully hidden under the region (WCAG 2.4.11). */
  declare avoidFocusObscuring: boolean;
  /** `adopted` (constructable stylesheets, default), `link` (a stylesheet at `styleHref`) or `none`. */
  declare styleStrategy: 'adopted' | 'link' | 'none';
  /** Nonce for the stylesheet link and for style fallbacks under a strict CSP. */
  declare nonce: string;
  declare styleHref: string | undefined;
  declare obscureStrategy: WarToasterObscureStrategy;
  private obscureFrame: number | undefined;
  private obscureActive = false;
  declare reorderEasing: string | undefined;
  private readonly toastPositions = new Map<string, { x: number; y: number }>();
  private readonly toastStates = new Map<string, string>();
  /** Reads are batched per update; `forcedLayouts` stays at most one per batch. */
  readonly layoutStats = { batches: 0, reads: 0, writes: 0 };
  declare exitTransition: WarToasterTransition | undefined;
  declare enterDuration: number | undefined;
  declare exitDuration: number | undefined;
  declare motion: WarToasterMotion;
  /** `auto` follows prefers-reduced-motion; the countdown then moves in steps. */
  declare reducedMotion: 'auto' | 'always' | 'never' | undefined;
  /** Multiplies finite durations while reduced motion is active. */
  declare reducedMotionDurationMultiplier: number | undefined;
  declare swipe: boolean;
  /** Keeps a visible close button next to every swipe gesture (WCAG 2.5.1, 2.5.7). */
  declare swipeDismissAlternative: boolean;
  /** Space separated; defaults to the side the region is anchored to. */
  declare swipeDirections: string | undefined;
  /** Pixels a toast must travel to be dismissed. */
  declare swipeThreshold: number;
  /** Pixels per millisecond that dismiss a shorter flick. */
  declare swipeVelocity: number;
  declare size: WarToasterSize;
  declare density: WarToasterDensity;
  /** Drop the built-in look, to style the parts yourself. */
  declare unstyled: boolean;
  declare severityLabel: boolean;
  /**
   * `eager` mounts the two live regions before any toast, so the first
   * message is announced; `lazy` creates them on first use; `off` leaves
   * announcing to each toast's own role.
   */
  declare liveRegions: 'off' | 'eager' | 'lazy';
  /** Start announcements with the severity, for example "Error:". */
  declare announceSeverity: boolean | undefined;
  declare minAnnounceGap: number | undefined;
  declare batchThreshold: number | undefined;
  declare batchTemplate: string | undefined;
  declare liveUsed: boolean;
  /**
   * `light`, `dark` or `high-contrast` pin the theme on this toaster through
   * `data-war-theme`; `auto` (default) follows the page and the system
   * (prefers-color-scheme and prefers-contrast).
   */
  declare theme: string;
  /** `drain` empties the countdown; `fill` fills it. */
  declare progressDirection: 'drain' | 'fill';
  /** `inline` follows the writing direction; `physical-ltr` always runs left to right. */
  declare progressAxis: 'inline' | 'physical-ltr';
  /** Writing mode of the region, for vertical interfaces. */
  declare writingMode:
    'inherit' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare textOrientation: 'mixed' | 'upright' | 'sideways';
  /** Milliseconds between updates of relative timestamps. */
  declare relativeTimeRefresh: number;
  /** Crossfade colours when the theme changes. */
  declare themeTransition: boolean;
  private resolved = '';
  declare politenessMap: WarToasterPoliteness | undefined;
  declare classNames: WarToasterClassNames | undefined;

  private swiping?: Swipe;
  private readonly focusedAlerts = new Set<string>();
  private readonly expanded = new Set<string>();
  private readonly actionState = new Map<string, ActionState>();
  private ticker?: ReturnType<typeof setInterval>;
  private stampTicker?: ReturnType<typeof setInterval>;
  private readonly localize = new LocalizeController(this);
  private bound?: WarToasterStore;
  private release: (() => void)[] = [];
  /** Last focused element outside the region, to restore focus on dismissal. */
  private origin?: HTMLElement;

  constructor() {
    super();
    this.toasterId = 'default';
    this.position = 'bottom-end';
    this.noPauseOnHover = false;
    this.noPauseOnFocus = false;
    this.noPauseOnPageHidden = false;
    this.closeButton = 'always';
    this.actionLayout = 'inline';
    this.actionDismiss = 'always';
    this.dismissOnClick = false;
    this.clickThrough = false;
    this.progress = 'none';
    this.pauseOnBlur = false;
    this.pauseScope = 'toast';
    this.stackOrder = 'auto';
    this.collapsed = false;
    this.hotkey = 'F8';
    this.contained = false;
    this.topLayer = false;
    this.counterMax = 99;
    this.transition = 'slide';
    this.reorderTransition = true;
    this.avoidFocusObscuring = true;
    this.styleStrategy = 'adopted';
    this.swipeDismissAlternative = true;
    this.obscureStrategy = 'reposition';
    this.motion = 'system';
    this.swipe = false;
    this.swipeThreshold = 80;
    this.swipeVelocity = 0.5;
    this.size = 'md';
    this.density = 'comfortable';
    this.unstyled = false;
    this.severityLabel = false;
    this.liveRegions = 'off';
    this.theme = 'auto';
    this.progressDirection = 'drain';
    this.progressAxis = 'inline';
    this.writingMode = 'inherit';
    this.textOrientation = 'mixed';
    this.relativeTimeRefresh = 30000;
    this.themeTransition = false;
    this.liveUsed = false;
  }

  /** The store behind this region. */
  get store(): WarToasterStore {
    return createToaster({ id: this.toasterId });
  }

  private resolvePortal(): Element | undefined {
    const target = this.portalTarget;
    if (target === undefined || this.disablePortal) return undefined;
    const doc = this.ownerDocument;
    const found =
      typeof target === 'string'
        ? doc.querySelector(target)
        : typeof target === 'function'
          ? target()
          : target;
    if (found) return found;
    warnToast(
      'WT-W013',
      `portalTarget ${String(typeof target === 'string' ? target : 'value')} not found.`,
    );
    return doc.body;
  }

  override connectedCallback(): void {
    if (!this.portalling) {
      const target = this.resolvePortal();
      if (target && this.parentNode !== target) {
        this.portalling = true;
        target.appendChild(this);
        this.portalling = false;
        this.dispatchEvent(
          new CustomEvent('war-toaster-portal-mounted', {
            bubbles: true,
            composed: true,
            detail: { target },
          }),
        );
        return;
      }
    }
    super.connectedCallback();
    this.bind();
    WarToaster.regions.add(this);
    this.disposables.add(() => WarToaster.regions.delete(this));
    const system = ['(prefers-color-scheme: dark)', '(prefers-contrast: more)']
      .map((query) =>
        typeof matchMedia === 'function' ? matchMedia(query) : undefined,
      )
      .filter((media): media is MediaQueryList => media !== undefined);
    const onSystem = () => this.applyTheme();
    for (const media of system) media.addEventListener?.('change', onSystem);
    this.disposables.add(() => {
      for (const media of system)
        media.removeEventListener?.('change', onSystem);
    });
    const doc = this.ownerDocument;
    const viewWindow = doc.defaultView;
    const onResize = () => {
      this.viewportWidth = viewWindow?.innerWidth ?? 0;
      this.requestUpdate();
    };
    onResize();
    viewWindow?.addEventListener('resize', onResize);
    this.disposables.add(() =>
      viewWindow?.removeEventListener('resize', onResize),
    );
    const visibility = () => {
      if (this.noPauseOnPageHidden) return;
      if (doc.visibilityState === 'hidden')
        this.bound?.pause(undefined, 'page');
      else this.bound?.resume(undefined, 'page');
    };
    doc.addEventListener('visibilitychange', visibility);
    const view = doc.defaultView;
    const blur = () => {
      if (this.pauseOnBlur) this.bound?.pause(undefined, 'blur');
    };
    const focus = () => this.bound?.resume(undefined, 'blur');
    const onFocusChange = () => this.scheduleObscureCheck();
    doc.addEventListener('focusin', onFocusChange);
    this.disposables.add(() => {
      doc.removeEventListener('focusin', onFocusChange);
      if (this.obscureFrame !== undefined)
        viewWindow?.cancelAnimationFrame?.(this.obscureFrame);
    });
    const key = (event: KeyboardEvent) => this.onHotkey(event);
    view?.addEventListener('blur', blur);
    view?.addEventListener('focus', focus);
    doc.addEventListener('keydown', key);
    this.disposables.add(() => {
      view?.removeEventListener('blur', blur);
      view?.removeEventListener('focus', focus);
      doc.removeEventListener('keydown', key);
      clearInterval(this.ticker);
      this.ticker = undefined;
      clearInterval(this.stampTicker);
      this.stampTicker = undefined;
      doc.removeEventListener('visibilitychange', visibility);
      this.unbind();
    });
  }

  private applyResponsive(): void {
    if (!this.responsive && this.fullWidthBelow === undefined) {
      this.effectiveMax = undefined;
      this.toggleAttribute('data-full-width', false);
      return;
    }
    if (
      !this.baseRule ||
      (this.baseRule.applied ?? this.baseRule.position) !== this.position
    )
      this.baseRule = { position: this.position };
    const layout = resolveToastLayout(
      this.viewportWidth,
      this.responsive,
      this.breakpoints,
      this.fullWidthBelow,
    );
    const next = layout.position ?? this.baseRule.position;
    this.baseRule.applied = next;
    if (this.position !== next) this.position = next;
    this.effectiveMax = layout.maxVisible;
    this.toggleAttribute('data-full-width', layout.fullWidth);
    this.dataset['breakpoints'] = layout.matched.join(' ');
  }

  protected override willUpdate(): void {
    if (this.bound && this.bound.id !== this.toasterId) this.bind();
    this.applyResponsive();
    this.toggleAttribute(
      'unstyled',
      this.styleStrategy === 'none' || this.hasAttribute('unstyled'),
    );
    if (this.nonce)
      (globalThis as { litNonce?: string }).litNonce ??= this.nonce;
    const config: Partial<WarToasterConfig> = {
      maxVisible: this.effectiveMax ?? this.maxVisible,
      defaultDuration: this.defaultDuration,
      durationByType: this.durationByType,
      queueOverflow: this.queueOverflow,
      dedupeWindow: this.dedupeWindow,
      groupThreshold: this.groupThreshold,
      hookTimeout: this.hookTimeout,
      minDuration: this.minDuration,
      maxDuration: this.maxDuration,
      readingSpeed: this.readingSpeed,
      durationScale: this.durationScale,
      actionDuration: this.actionDuration,
      timerStart: this.timerStart,
      bypassPriority: this.bypassPriority,
      maxQueued: this.maxQueued,
      maxMessageLength: this.maxMessageLength,
      normalizeText: this.normalizeText,
      enterDuration: this.enterDuration,
      exitDuration: this.exitDuration,
      locale: this.localize.locale,
      reducedMotion: this.reducedMotion,
      reducedMotionDurationMultiplier: this.reducedMotionDurationMultiplier,
    };
    for (const key of Object.keys(config) as (keyof WarToasterConfig)[])
      if (config[key] === undefined) delete config[key];
    this.bound?.configure(config);
    this.bound?.announcer.configure({
      ...(this.announceSeverity !== undefined && {
        severityPrefix: this.announceSeverity,
      }),
      ...(this.minAnnounceGap !== undefined && {
        minAnnounceGap: this.minAnnounceGap,
      }),
      ...(this.batchThreshold !== undefined && {
        batchThreshold: this.batchThreshold,
      }),
      ...(this.batchTemplate !== undefined && {
        batchTemplate: this.batchTemplate,
      }),
      severityLabels: Object.fromEntries(
        ['info', 'success', 'warning', 'error', 'loading'].map((type) => [
          type,
          this.text(`toastType_${type}`),
        ]),
      ),
    });
  }

  private writeLive(announcement: WarToastAnnouncement): void {
    this.emit('toast-announce', announcement);
    if (this.liveRegions === 'off') return;
    if (!this.liveUsed) {
      this.liveUsed = true;
      void this.updateComplete.then(() => this.writeLive(announcement));
      return;
    }
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      `[data-live="${announcement.politeness}"]`,
    );
    if (!target) return;
    // Clearing first makes the same text speak again.
    target.textContent = '';
    setTimeout(() => (target.textContent = announcement.text), 20);
  }

  /** A built-in string: the `messages` override first, then the catalog. */
  private text(key: string, values: Record<string, string | number> = {}) {
    const custom = this.messages;
    const own = custom && Object.hasOwn(custom, key) ? custom[key] : undefined;
    const result =
      own === undefined
        ? this.localize.message(key, values)
        : formatMessage(own, this.localize.locale, values);
    return this.pseudo ? pseudoLocalize(result) : result;
  }

  private bind(): void {
    this.unbind();
    const store = this.store;
    this.bound = store;
    this.release = [
      store.subscribe(() => this.requestUpdate()),
      store.announcer.subscribe((announcement) => this.writeLive(announcement)),
      store.onSecurity((event) =>
        this.emit(`toast-${event.type}`, {
          id: event.id,
          detail: event.detail,
        }),
      ),
      store.on('removed', (event) =>
        this.emit('toast-removed', {
          id: event.id,
          reason: event.reason ?? '',
        }),
      ),
    ];
    // Apply the element's settings before queued toasts are shown.
    this.willUpdate();
    this.release.push(store.mount());
    this.requestUpdate();
  }

  private unbind(): void {
    for (const release of this.release) release();
    this.release = [];
    this.bound = undefined;
  }

  /** Changes the theme at runtime; toasts and timers are not touched. */
  setTheme(theme: string): void {
    this.theme = theme;
  }

  /** The theme in effect, with `auto` resolved from the system settings. */
  get resolvedTheme(): string {
    if (this.theme !== 'auto') return this.theme;
    const media = (query: string) =>
      typeof matchMedia === 'function' && matchMedia(query).matches;
    if (media('(prefers-contrast: more)')) return 'high-contrast';
    return media('(prefers-color-scheme: dark)') ? 'dark' : 'light';
  }

  private applyTheme(): void {
    if (this.theme === 'auto') this.removeAttribute('data-war-theme');
    else this.setAttribute('data-war-theme', this.theme);
    const resolved = this.resolvedTheme;
    if (resolved !== this.resolved) {
      this.resolved = resolved;
      this.emit('toast-theme-resolved', { theme: resolved });
    }
  }

  protected override update(changed: PropertyValues): void {
    this.toastPositions.clear();
    if (this.reorderTransition)
      for (const element of this.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="toast"][data-toast-id]',
      ) ?? []) {
        const box = element.getBoundingClientRect();
        this.toastPositions.set(element.dataset['toastId']!, {
          x: box.left,
          y: box.top,
        });
      }
    super.update(changed);
  }

  private scheduleObscureCheck(): void {
    if (!this.avoidFocusObscuring) return;
    const view = this.ownerDocument.defaultView;
    if (!view?.requestAnimationFrame) return;
    if (this.obscureFrame !== undefined)
      view.cancelAnimationFrame(this.obscureFrame);
    this.obscureFrame = view.requestAnimationFrame(() => {
      this.obscureFrame = undefined;
      this.checkObscured();
    });
  }

  private checkObscured(): void {
    const target = this.ownerDocument.activeElement;
    const region =
      this.shadowRoot?.querySelector<HTMLElement>('[part="region"]');
    const hasToasts = this.hasFocusable();
    if (
      !target ||
      !region ||
      target === this ||
      this.contains(target) ||
      !hasToasts
    ) {
      this.clearObscure();
      return;
    }
    const regionBox = this.getBoundingClientRect();
    const box = region.getBoundingClientRect();
    const area = box.width > 0 ? box : regionBox;
    const hit = target.getBoundingClientRect();
    if (!isFullyObscured(hit, area)) {
      this.clearObscure();
      return;
    }
    const strategy = this.obscureStrategy;
    if (strategy === 'collapse') this.collapsed = true;
    else if (strategy === 'offset') {
      const shift = obscureShift(
        hit,
        area,
        this.ownerDocument.defaultView?.innerHeight ?? 0,
      );
      this.style.setProperty('--war-toaster-avoid-shift', `${shift}px`);
    } else this.setAttribute('data-avoid', 'flip');
    this.obscureActive = true;
    this.dispatchEvent(
      new CustomEvent('war-toaster-obscure-avoided', {
        bubbles: true,
        composed: true,
        detail: { strategy, target },
      }),
    );
  }

  private clearObscure(): void {
    if (!this.obscureActive) return;
    this.obscureActive = false;
    this.removeAttribute('data-avoid');
    this.style.removeProperty('--war-toaster-avoid-shift');
  }

  private travelDirection(): WarToastDirection {
    if (this.position.endsWith('start')) return 'start';
    if (this.position.endsWith('end')) return 'end';
    return this.position.startsWith('top') ? 'up' : 'down';
  }

  private runMotion(): void {
    const elements = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="toast"][data-toast-id]',
      ) ?? []),
    ];
    const custom = getToastTransition(this.transition) !== undefined;
    this.toggleAttribute('data-custom-transition', custom);
    const reduced = this.bound?.isReducedMotion() ?? false;
    const reorder = this.reorderTransition && !reduced;
    const style = getComputedStyle(this);
    const token = Number.parseFloat(
      style.getPropertyValue('--war-toast-duration-reorder'),
    );
    const reorderMs = Number.isFinite(token)
      ? token
      : (this.reorderDuration ?? 200);
    // Read phase: every measurement happens before the first write.
    const phaseMs = {
      enter:
        Number.parseFloat(
          style.getPropertyValue('--war-toast-duration-enter'),
        ) ||
        (this.enterDuration ?? 150),
      exit:
        Number.parseFloat(
          style.getPropertyValue('--war-toast-duration-exit'),
        ) ||
        (this.exitDuration ?? 150),
    };
    const boxes = reorder
      ? elements.map((el) => el.getBoundingClientRect())
      : [];
    this.layoutStats.batches += 1;
    this.layoutStats.reads += boxes.length;
    // Write phase: only Web Animations (transform/opacity), no layout reads.
    for (const [index, element] of elements.entries()) {
      const id = element.dataset['toastId']!;
      const state = element.dataset['state'] ?? '';
      const before = this.toastStates.get(id);
      this.toastStates.set(id, state);
      if (typeof element.animate !== 'function') continue;
      if (
        custom &&
        before !== state &&
        (state === 'entering' || state === 'exiting')
      ) {
        const phase = state === 'entering' ? 'enter' : 'exit';
        const frames = resolveToastKeyframes(
          this.transition,
          phase,
          this.travelDirection(),
          reduced,
        );
        if (frames)
          element.animate([...frames], {
            duration: phaseMs[phase],
            easing: 'ease',
            fill: phase === 'exit' ? 'forwards' : 'none',
          });
      }
      const from = this.toastPositions.get(id);
      if (
        !reorder ||
        !from ||
        reorderMs <= 0 ||
        element.hasAttribute('data-swiping')
      )
        continue;
      const box = boxes[index]!;
      const dx = from.x - box.left;
      const dy = from.y - box.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      this.layoutStats.writes += 1;
      element.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: reorderMs, easing: this.reorderEasing ?? 'ease' },
      );
    }
    const alive = new Set(
      elements.map((element) => element.dataset['toastId']!),
    );
    for (const id of this.toastStates.keys())
      if (!alive.has(id)) this.toastStates.delete(id);
  }

  protected override updated(): void {
    this.runMotion();
    this.applyTheme();
    this.focusAlerts();
    for (const [name, value] of [
      ['--war-toast-duration-enter', this.enterDuration],
      ['--war-toast-duration-exit', this.exitDuration],
    ] as const)
      if (value !== undefined) this.style.setProperty(name, `${value}ms`);
    if (this.topLayer && this.showPopover && !this.matches(':popover-open')) {
      this.popover = 'manual';
      this.showPopover();
    }
    const stamped = (this.bound?.getSnapshot() ?? []).some(
      (toast) => toast.showRelativeTime && toast.timestamp !== undefined,
    );
    if (stamped && this.stampTicker === undefined)
      this.stampTicker = setInterval(
        () => this.requestUpdate(),
        Math.max(250, this.relativeTimeRefresh),
      );
    else if (!stamped && this.stampTicker !== undefined) {
      clearInterval(this.stampTicker);
      this.stampTicker = undefined;
    }
    const ticking =
      this.progress !== 'none' &&
      (this.bound?.getSnapshot() ?? []).some(
        (toast) => toast.state !== 'queued' && Number.isFinite(toast.duration),
      );
    if (ticking && this.ticker === undefined)
      this.ticker = setInterval(() => this.requestUpdate(), 100);
    else if (!ticking && this.ticker !== undefined) {
      clearInterval(this.ticker);
      this.ticker = undefined;
    }
  }

  private onHotkey(event: KeyboardEvent): void {
    if (!this.hotkey) return;
    const parts = this.hotkey.toLowerCase().split('+');
    const key = parts.pop()!;
    const matches =
      (event.key.toLowerCase() === key ||
        event.code.toLowerCase() === `key${key}`) &&
      event.altKey === parts.includes('alt') &&
      event.ctrlKey === parts.includes('ctrl') &&
      event.shiftKey === parts.includes('shift') &&
      event.metaKey === parts.includes('meta');
    if (!matches) return;
    const regions = [...WarToaster.regions].filter(
      (region) => region.isConnected && region.hotkey,
    );
    if (regions[0] !== this) return;
    const current = regions.findIndex((region) => region.hasFocusWithin());
    if (current >= 0) {
      event.preventDefault();
      const withToasts = regions.filter((region) => region.hasFocusable());
      const next =
        withToasts[
          (withToasts.indexOf(regions[current]!) + 1) % withToasts.length
        ];
      if (next && next !== regions[current] && next.focusRegion()) {
        next.origin = regions[current]!.origin;
        return;
      }
      regions[current]!.origin?.focus();
      return;
    }
    const candidates = regions.filter((region) => region.hasFocusable());
    const target = candidates.at(-1);
    if (!target) return;
    event.preventDefault();
    const previous = this.ownerDocument.activeElement as HTMLElement;
    if (target.focusRegion()) target.origin = previous;
  }

  private static readonly regions = new Set<WarToaster>();

  private hasFocusWithin(): boolean {
    try {
      return !!this.shadowRoot?.activeElement;
    } catch {
      return false;
    }
  }

  private hasFocusable(): boolean {
    return (
      (this.shadowRoot?.querySelectorAll('[part="toast"]').length ?? 0) > 0
    );
  }

  override focus(): void {
    this.focusRegion();
  }

  /** Move focus into the newest toast of this region, expanding a collapsed stack. Returns false when empty. */
  focusRegion(): boolean {
    const toasts = [
      ...(this.shadowRoot?.querySelectorAll('[part="toast"]') ?? []),
    ];
    const target = toasts
      .at(this.newestOnTop() ? 0 : -1)
      ?.querySelector<HTMLElement>('button, input');
    if (!target) return false;
    if (this.collapsed) this.collapsed = false;
    target.focus();
    this.dispatchEvent(
      new CustomEvent('war-toaster-region-focus', {
        bubbles: true,
        composed: true,
        detail: { label: this.regionLabel ?? null },
      }),
    );
    return true;
  }

  private newestOnTop(): boolean {
    return this.stackOrder === 'auto'
      ? this.position.startsWith('top')
      : this.stackOrder === 'newest-top';
  }

  private pause(id: string, source: 'hover' | 'focus'): void {
    this.bound?.pause(this.pauseScope === 'region' ? undefined : id, source);
  }

  private resume(id: string, source: 'hover' | 'focus'): void {
    this.bound?.resume(this.pauseScope === 'region' ? undefined : id, source);
  }

  private onFocusIn(event: FocusEvent, id: string): void {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && from !== this) this.origin = from;
    if (!this.noPauseOnFocus) this.pause(id, 'focus');
  }

  private onFocusOut(event: FocusEvent, id: string): void {
    const toast = event.currentTarget as HTMLElement;
    // Moving between controls of one toast is not leaving it.
    if (toast.contains(event.relatedTarget as Node | null)) return;
    this.resume(id, 'focus');
  }

  private close(id: string, reason: string, data?: unknown): void {
    const focused = this.shadowRoot?.activeElement;
    this.actionState.delete(id);
    this.bound?.dismiss(id, { reason, data });
    if (focused) this.origin?.focus();
  }

  private setActionState(id: string, state?: ActionState): void {
    if (state) this.actionState.set(id, state);
    else this.actionState.delete(id);
    this.requestUpdate();
  }

  private act(toast: WarToastSnapshot, action: WarToastAction): void {
    const state = this.actionState.get(toast.id);
    if (state?.busy === action.id) return;
    if (!action.confirm || state?.confirm === action.id)
      this.store.notifyAction(toast.id, action.id);
    if (action.confirm && state?.confirm !== action.id) {
      this.setActionState(toast.id, { confirm: action.id });
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLElement>(
            `[data-toast-id="${CSS.escape(toast.id)}"] [data-cancel]`,
          )
          ?.focus(),
      );
      return;
    }
    const allowed = this.emit(
      'toast-action',
      { id: toast.id, action: action.id, data: toast.data },
      { cancelable: true },
    );
    if (!allowed) return;
    this.setActionState(toast.id);
    const policy = action.dismiss ?? this.actionDismiss;
    const done = (result?: unknown) => {
      if (result === false || policy === 'never') return;
      this.close(
        toast.id,
        typeof result === 'string' && result ? result : 'action',
        { action: action.id },
      );
    };
    const fail = () => this.setActionState(toast.id, { failed: action.id });
    let result: unknown;
    try {
      result = action.onClick?.(toast);
    } catch {
      fail();
      return;
    }
    if (!(result instanceof Promise)) return done(result);
    this.setActionState(toast.id, { busy: action.id });
    this.bound?.pause(toast.id, 'api');
    const settle = (run: () => void) => {
      this.bound?.resume(toast.id, 'api');
      this.setActionState(toast.id);
      run();
    };
    void result.then(
      (value) => settle(() => done(value)),
      () => settle(fail),
    );
    if (action.dismiss === 'always') this.close(toast.id, 'action');
  }

  private submit(toast: WarToastSnapshot, value: string): void {
    const input = toast.input!;
    const text = value.trim();
    const error = input.validate?.(text) || (text ? '' : input.label);
    if (error) {
      this.setActionState(toast.id, { failed: `input:${error}` });
      return;
    }
    input.onSubmit(text, toast);
    this.close(toast.id, 'action', { value: text });
  }

  private renderActions(toast: WarToastSnapshot) {
    const actions = [
      ...(toast.action ? [toast.action] : []),
      ...(toast.actions ?? []),
    ];
    if (toast.renderActions) {
      const custom = this.customActions(toast);
      return custom ? html`<div class="actions">${custom}</div>` : nothing;
    }
    if (!actions.length) return nothing;
    const state = this.actionState.get(toast.id);
    const confirming = actions.find((a) => a.id === state?.confirm);
    if (confirming)
      return html`<div class="actions">
        <button
          part="action"
          type="button"
          data-variant="danger"
          @click=${() => this.act(toast, confirming)}
        >
          ${
            typeof confirming.confirm === 'string'
              ? confirming.confirm
              : this.text('toastConfirm')
          }
        </button>
        <button
          part="action"
          type="button"
          data-cancel
          @click=${() => this.setActionState(toast.id)}
        >
          ${this.text('toastCancel')}
        </button>
      </div>`;
    return html`<div class="actions">
      ${actions.map((action) => {
        const busy = state?.busy === action.id;
        const failed = state?.failed === action.id;
        if (action.href)
          return html`<a
            part="action"
            class=${this.classNames?.action ?? ''}
            data-action=${action.id}
            data-variant=${action.variant ?? nothing}
            href=${action.href}
            rel="noopener noreferrer"
            @click=${() => this.act(toast, action)}
            >${action.label}</a
          >`;
        return html`<button
          part="action"
          class=${this.classNames?.action ?? ''}
          type="button"
          data-action=${action.id}
          data-variant=${action.variant ?? nothing}
          aria-busy=${busy ? 'true' : nothing}
          aria-disabled=${busy ? 'true' : nothing}
          aria-keyshortcuts=${action.key ?? nothing}
          @click=${() => this.act(toast, action)}
        >
          ${
            busy
              ? (action.loadingLabel ?? `${action.label}…`)
              : failed
                ? this.text('toastRetry')
                : action.label
          }
        </button>`;
      })}
    </div>`;
  }

  private renderInput(toast: WarToastSnapshot) {
    const input = toast.input;
    if (!input) return nothing;
    const field = (event: Event) =>
      (event.currentTarget as HTMLElement)
        .closest('form')!
        .querySelector('input')!;
    return html`<form
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        this.submit(toast, field(event).value);
      }}
    >
      <input
        part="input"
        aria-label=${input.label}
        placeholder=${input.placeholder ?? input.label}
      />
      <button part="action" type="submit">
        ${input.submitLabel ?? this.text('toastSend')}
      </button>
      ${input.suggestions?.map(
        (suggestion) =>
          html`<button
            part="action"
            type="button"
            data-suggestion
            @click=${(event: Event) => {
              if (input.suggestionMode !== 'prefill')
                return this.submit(toast, suggestion);
              const target = field(event);
              target.value = suggestion;
              target.focus();
            }}
          >
            ${suggestion}
          </button>`,
      )}
    </form>`;
  }

  private renderProgress(toast: WarToastSnapshot) {
    if (this.progress === 'none' || !Number.isFinite(toast.duration))
      return nothing;
    const remaining = this.bound?.getRemaining(toast.id) ?? 0;
    const exact = (remaining / toast.duration) * 100;
    // Reduced motion: the countdown moves in 25% steps instead of smoothly.
    const drained = this.bound?.isReducedMotion()
      ? Math.min(100, Math.ceil(exact / 25) * 25)
      : Math.round(exact);
    const left = this.progressDirection === 'fill' ? 100 - drained : drained;
    return html`<span
      part="progress"
      aria-hidden="true"
      data-progress=${this.progress}
      data-axis=${this.progressAxis === 'physical-ltr' ? 'physical' : nothing}
      ?data-paused=${toast.state === 'paused'}
      ${ref((el) =>
        el instanceof HTMLElement
          ? setStyles(
              el,
              this.progress === 'bar'
                ? `inline-size:${left}%`
                : this.progress === 'ring'
                  ? `--left:${left}`
                  : '',
            )
          : undefined,
      )}
      >${this.progress === 'text' ? `${Math.ceil(remaining / 1000)}s` : ''}</span
    >`;
  }

  private onToastKey(event: KeyboardEvent, toast: WarToastSnapshot): void {
    if (this.onArrow(event)) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this.actionState.get(toast.id)?.confirm)
        this.setActionState(toast.id);
      else this.close(toast.id, 'escape');
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.composedPath()[0] instanceof HTMLInputElement) return;
    const action = [toast.action, ...(toast.actions ?? [])].find(
      (a) => a?.key?.toLowerCase() === event.key.toLowerCase(),
    );
    if (!action) return;
    event.preventDefault();
    this.act(toast, action);
  }

  private onBodyClick(event: MouseEvent, toast: WarToastSnapshot): void {
    const closer = event
      .composedPath()
      .find(
        (node) =>
          node instanceof HTMLElement && node.hasAttribute('data-toast-close'),
      );
    if (closer) return this.close(toast.id, 'user');
    if (!(toast.dismissOnClick ?? this.dismissOnClick)) return;
    const onControl = event
      .composedPath()
      .some(
        (node) =>
          node instanceof HTMLElement &&
          node.matches('a, button, input, select, textarea'),
      );
    const selection = this.ownerDocument.getSelection();
    if (!onControl && (selection?.isCollapsed ?? true))
      this.close(toast.id, 'click');
  }

  private directions(): string[] {
    const rtl = this.matches(':dir(rtl)');
    if (this.swipeDirections) {
      // Logical names follow the writing direction; `toward-edge` is the nearest screen edge.
      const toward = this.position.endsWith('start')
        ? rtl
          ? 'right'
          : 'left'
        : this.position.endsWith('end')
          ? rtl
            ? 'left'
            : 'right'
          : this.position.startsWith('top')
            ? 'up'
            : 'down';
      const map: Record<string, string> = {
        'inline-end': rtl ? 'left' : 'right',
        'inline-start': rtl ? 'right' : 'left',
        'toward-edge': toward,
        none: '',
      };
      return this.swipeDirections
        .split(/\s+/)
        .map((token) => map[token] ?? token)
        .filter(Boolean);
    }
    if (this.position.endsWith('end')) return [rtl ? 'left' : 'right'];
    if (this.position.endsWith('start')) return [rtl ? 'right' : 'left'];
    return [this.position.startsWith('top') ? 'up' : 'down'];
  }

  private emitSwipe(
    id: string,
    phase: string,
    direction: string,
    distance: number,
  ): boolean {
    return this.emit(
      'toast-swipe',
      { id, phase, direction, distance: Math.round(distance) },
      { cancelable: phase === 'start' },
    );
  }

  private travel(event: PointerEvent) {
    const swipe = this.swiping!;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    const direction: WarToasterSwipeDirection =
      Math.abs(dx) >= Math.abs(dy)
        ? dx < 0
          ? 'left'
          : 'right'
        : dy < 0
          ? 'up'
          : 'down';
    return {
      dx,
      dy,
      direction,
      distance: Math.max(Math.abs(dx), Math.abs(dy)),
    };
  }

  private onPointerDown(event: PointerEvent, toast: WarToastSnapshot): void {
    if (!this.swipe || event.button > 0) return;
    const onControl = event
      .composedPath()
      .some(
        (node) =>
          node instanceof HTMLElement && node.matches('a, button, input'),
      );
    if (onControl || !this.emitSwipe(toast.id, 'start', '', 0)) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.swiping = {
      id: toast.id,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
    };
    this.bound?.pause(toast.id, 'hover');
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.swiping) return;
    const { dx, dy, direction, distance } = this.travel(event);
    const element = event.currentTarget as HTMLElement;
    // Directions that cannot dismiss resist the pointer.
    const give = this.directions().includes(direction) ? 1 : 0.2;
    element.toggleAttribute('data-swiping', true);
    element.dataset.swipeDirection = direction;
    element.style.translate =
      direction === 'left' || direction === 'right'
        ? `${dx * give}px 0`
        : `0 ${dy * give}px`;
    this.emitSwipe(this.swiping.id, 'move', direction, distance);
  }

  private onPointerUp(event: PointerEvent): void {
    const swipe = this.swiping;
    if (!swipe) return;
    const { direction, distance } = this.travel(event);
    this.swiping = undefined;
    const element = event.currentTarget as HTMLElement;
    element.removeAttribute('data-swiping');
    const velocity = distance / Math.max(1, event.timeStamp - swipe.at);
    const dismiss =
      event.type !== 'pointercancel' &&
      this.directions().includes(direction) &&
      (distance >= this.swipeThreshold ||
        (distance > 20 && velocity >= this.swipeVelocity));
    this.emitSwipe(swipe.id, dismiss ? 'end' : 'cancel', direction, distance);
    this.bound?.resume(swipe.id, 'hover');
    if (dismiss) this.close(swipe.id, 'swipe');
    else element.style.translate = '';
  }

  private onArrow(event: KeyboardEvent): boolean {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return false;
    if (event.composedPath()[0] instanceof HTMLInputElement) return false;
    const toasts = [
      ...this.shadowRoot!.querySelectorAll<HTMLElement>('[data-toast-id]'),
    ];
    const at = toasts.indexOf(event.currentTarget as HTMLElement);
    const next = toasts[at + (event.key === 'ArrowDown' ? 1 : -1)];
    event.preventDefault();
    next?.querySelector<HTMLElement>('button, input')?.focus();
    return true;
  }

  private focusAlerts(): void {
    for (const toast of this.bound?.getSnapshot() ?? []) {
      if (
        toast.role !== 'alertdialog' ||
        toast.state === 'queued' ||
        this.focusedAlerts.has(toast.id)
      )
        continue;
      const target = this.shadowRoot?.querySelector<HTMLElement>(
        `[data-toast-id="${CSS.escape(toast.id)}"] button`,
      );
      if (!target) continue;
      this.focusedAlerts.add(toast.id);
      this.origin = this.ownerDocument.activeElement as HTMLElement;
      target.focus();
    }
  }

  // Whitespace inside these two elements is part of the toast text.
  private renderText(toast: WarToastSnapshot) {
    const names = this.classNames;
    const type = `toastType_${toast.type}` as 'toastClose';
    const severity =
      this.severityLabel && toast.type !== 'neutral'
        ? html`<span part="severity" class="severity"
            >${this.text(type)}:</span
          >`
        : nothing;
    const tag =
      toast.titleTag && toast.titleTag !== 'div'
        ? unsafeStatic(toast.titleTag)
        : literal`div`;
    // prettier-ignore
    return html`${shtml`<${tag} part="title" dir="auto" class=${names?.title ?? ''} id="${toast.id}-title">${severity}${toast.message}</${tag}>`}
      ${toast.description ? html`<div part="description" dir="auto" id="${toast.id}-desc" class=${names?.description ?? ''}>${toast.description}</div>` : nothing}`;
  }

  private renderExtras(toast: WarToastSnapshot) {
    const value = toast.progressValue;
    const expanded = this.expanded.has(toast.id);
    return html`${
      value === null || value === undefined
        ? nothing
        : html`<progress
            part="task-progress"
            max="100"
            .value=${value}
            aria-label=${this.text('toastProgress')}
          ></progress>`
    }${
      toast.expandable && toast.lines
        ? html`<button
            part="expand"
            type="button"
            aria-expanded=${expanded ? 'true' : 'false'}
            @click=${() => {
              if (expanded) this.expanded.delete(toast.id);
              else this.expanded.add(toast.id);
              this.requestUpdate();
            }}
          >
            ${this.text(expanded ? 'toastShowLess' : 'toastShowMore')}
          </button>`
        : nothing
    }`;
  }

  private renderAvatar(toast: WarToastSnapshot) {
    const avatar = toast.avatar;
    if (!avatar) return nothing;
    return typeof avatar === 'string'
      ? html`<img part="avatar" src=${avatar} alt="" />`
      : html`<span part="avatar" aria-hidden="true">${avatar}</span>`;
  }

  private renderTimestamp(toast: WarToastSnapshot) {
    if (!toast.showRelativeTime || toast.timestamp === undefined)
      return nothing;
    const now = Date.now();
    return html`<time
      part="timestamp"
      datetime=${new Date(toast.timestamp).toISOString()}
      title=${new Intl.DateTimeFormat(this.localize.locale, {
        dateStyle: 'medium',
        timeStyle: 'medium',
      }).format(toast.timestamp)}
      >${relativeTimeLabel(
        toast.timestamp,
        now,
        this.localize.locale,
        toast.relativeTimeStyle,
        this.text('toastJustNow'),
      )}</time
    >`;
  }

  private roleFor(toast: WarToastSnapshot): string {
    const politeness =
      toast.politeness ??
      this.politenessMap?.[toast.type as WarToastType] ??
      (toast.type === 'error' ? 'assertive' : 'polite');
    return toast.role ?? (politeness === 'assertive' ? 'alert' : 'status');
  }

  private rendered = new Map<
    string,
    { snapshot: WarToastSnapshot; node: Node | null }
  >();

  private context(toast: WarToastSnapshot): WarToastRenderContext {
    const store = this.store;
    const ids = {
      root: toast.id,
      title: `${toast.id}-title`,
      description: `${toast.id}-desc`,
    };
    return {
      toast,
      data: toast.data,
      type: toast.type,
      state: toast.state,
      remainingMs: store.getRemaining(toast.id) ?? 0,
      paused: toast.state === 'paused',
      ids,
      titleId: ids.title,
      formatters: store.formatters,
      dismiss: (reason = 'user') => store.dismiss(toast.id, { reason }),
      update: (patch) => store.update(toast.id, patch),
      pauseTimer: () => store.pause(toast.id, 'api'),
      resumeTimer: () => store.resume(toast.id, 'api'),
      runAction: (id) => {
        const action = [toast.action, ...(toast.actions ?? [])].find(
          (a) => a?.id === id,
        );
        if (action) this.act(toast, action);
      },
      getRootProps: () => ({
        role: this.roleFor(toast),
        'aria-atomic': 'true',
        'data-toast-id': toast.id,
      }),
      getCloseProps: () => ({
        type: 'button',
        'aria-label': toast.closeLabel ?? this.text('toastClose'),
        'data-toast-close': '',
      }),
    };
  }

  /** Output of `render`, kept until the toast changes. */
  private renderedContent(toast: WarToastSnapshot): Node | null {
    const cached = this.rendered.get(toast.id);
    if (cached?.snapshot === toast) return cached.node;
    let node: Node | null = null;
    try {
      const output = toast.render?.(this.context(toast));
      if (typeof output === 'string')
        node = this.ownerDocument.createTextNode(output);
      else if (output) node = output;
    } catch (error) {
      warnToast('WT-W007', `a render function failed (${String(error)}).`);
    }
    if (
      node instanceof Element &&
      toast.headless &&
      !node.hasAttribute('role')
    ) {
      warnToast(
        'WT-W008',
        'a headless render did not apply getRootProps(); added the live-region role.',
      );
      node.setAttribute('role', this.roleFor(toast));
      node.setAttribute('aria-atomic', 'true');
    }
    this.rendered.set(toast.id, { snapshot: toast, node });
    return node;
  }

  private customActions(toast: WarToastSnapshot): Node | null {
    const key = `${toast.id}:actions`;
    const cached = this.rendered.get(key);
    if (cached?.snapshot === toast) return cached.node;
    const find = (id: string) =>
      [toast.action, ...(toast.actions ?? [])].find((a) => a?.id === id);
    const helpers: WarToastActionHelpers = {
      bindAction: (element, actionId) => {
        const action = find(actionId);
        if (!action) {
          warnToast('WT-W009', `no action \"${actionId}\" to bind.`);
          return () => undefined;
        }
        const run = () => this.act(toast, action);
        element.addEventListener('click', run);
        element.dataset['action'] = actionId;
        return () => element.removeEventListener('click', run);
      },
      getActionProps: (actionId) => ({
        type: 'button',
        'data-action': actionId,
        ...(find(actionId)?.key
          ? { 'aria-keyshortcuts': find(actionId)!.key! }
          : {}),
      }),
    };
    let node: Node | null = null;
    try {
      node = toast.renderActions?.(this.context(toast), helpers) ?? null;
    } catch (error) {
      warnToast('WT-W007', `renderActions failed (${String(error)}).`);
    }
    if (
      node instanceof Element &&
      !node.querySelector('[data-action]') &&
      !node.hasAttribute('data-action')
    )
      warnToast(
        'WT-W009',
        'renderActions did not bind any action; use helpers.bindAction().',
      );
    this.rendered.set(key, { snapshot: toast, node });
    return node;
  }

  private renderToast(toast: WarToastSnapshot, depth: number, index: number) {
    const icon =
      toast.icon === null
        ? null
        : (toast.icon ?? icons[toast.type as WarToastType]);
    const closeMode = toast.closeButton ?? this.closeButton;
    const hasClose =
      (closeMode !== 'never' &&
        (closeMode !== 'auto' ||
          !Number.isFinite(toast.duration) ||
          !(toast.action || toast.actions?.length))) ||
      (this.swipe && this.swipeDismissAlternative);
    const failed = this.actionState.get(toast.id)?.failed;
    const role = this.liveRegions === 'off' ? this.roleFor(toast) : 'group';
    const content = toast.render ? this.renderedContent(toast) : undefined;
    const headless = Boolean(toast.headless && content);
    const names = this.classNames;
    return html`<div
      part="toast"
      class=${[names?.toast, toast.className].filter(Boolean).join(' ')}
      role=${headless ? nothing : role}
      aria-atomic=${headless || this.liveRegions !== 'off' ? nothing : 'true'}
      ?data-headless=${headless}
      aria-labelledby=${toast.role ? `${toast.id}-title` : nothing}
      aria-describedby=${toast.role && toast.description ? `${toast.id}-desc` : nothing}
      dir=${toast.chromeDir ?? toast.dir ?? nothing}
      lang=${toast.lang ?? nothing}
      data-writing-mode=${toast.writingMode && toast.writingMode !== 'inherit' ? toast.writingMode : nothing}
      data-text-orientation=${toast.textOrientation ?? nothing}
      data-variant-style=${toast.variant ?? nothing}
      data-lines=${toast.lines ? Math.min(6, Math.max(1, Math.round(toast.lines))) : nothing}
      ?data-expanded=${this.expanded.has(toast.id)}
      data-position=${this.position}
      data-index=${index}
      ?data-front=${depth === 0}
      ?data-paused=${toast.state === 'paused'}
      @pointerdown=${(event: PointerEvent) => this.onPointerDown(event, toast)}
      @pointermove=${(event: PointerEvent) => this.onPointerMove(event)}
      @pointerup=${(event: PointerEvent) => this.onPointerUp(event)}
      @pointercancel=${(event: PointerEvent) => this.onPointerUp(event)}
      data-type=${toast.type}
      data-state=${toast.state}
      data-toast-id=${toast.id}
      data-testid=${`war-toast-${toast.type}`}
      data-close=${closeMode}
      ${ref((el) =>
        el instanceof HTMLElement
          ? setStyles(el, `--depth:${depth};${toast.style ?? ''}`)
          : undefined,
      )}
      @pointerenter=${() => {
        if (!this.noPauseOnHover) this.pause(toast.id, 'hover');
      }}
      @pointerleave=${() => this.resume(toast.id, 'hover')}
      @focusin=${(event: FocusEvent) => this.onFocusIn(event, toast.id)}
      @focusout=${(event: FocusEvent) => this.onFocusOut(event, toast.id)}
      @keydown=${(event: KeyboardEvent) => this.onToastKey(event, toast)}
      @click=${(event: MouseEvent) => this.onBodyClick(event, toast)}
    >
      ${headless ? content : this.renderFrame(toast, content, icon, hasClose, failed)}
    </div>`;
  }

  private renderFrame(
    toast: WarToastSnapshot,
    content: Node | null | undefined,
    icon: unknown,
    hasClose: boolean,
    failed: string | undefined,
  ) {
    const names = this.classNames;
    return html`
      ${this.renderAvatar(toast)}
      ${
        icon
          ? html`<span
              part="icon"
              aria-hidden="true"
              ?data-mirror=${shouldMirrorIcon(
                toast.iconMirror,
                icon,
                toast.iconDirectional,
                (toast.chromeDir ?? toast.dir ?? this.localize.direction) ===
                  'rtl',
              )}
              >${icon}</span
            >`
          : nothing
      }
      <div class="body" dir=${toast.contentDir ?? nothing}>
        ${toast.header ? html`<div part="header">${toast.header}</div>` : nothing}
        ${content ? html`<div part="content">${content}</div>` : this.renderText(toast)}
        ${content ? nothing : this.renderExtras(toast)}
        ${this.renderTimestamp(toast)}
        ${toast.footer ? html`<div part="footer">${toast.footer}</div>` : nothing}
        ${this.renderInput(toast)}
        ${
          failed
            ? html`<div part="error">
                ${
                  failed.startsWith('input:')
                    ? failed.slice(6)
                    : this.text('toastActionFailed')
                }
              </div>`
            : nothing
        }
      </div>
      ${
        toast.count > 1
          ? html`<span
              part="count"
              aria-label=${this.text('toastRepeated', {
                count: toast.count,
              })}
              >×${toast.count}</span
            >`
          : nothing
      }
      ${this.renderActions(toast)}
      ${
        hasClose
          ? html`<button
              part="close"
              class=${names?.close ?? ''}
              type="button"
              aria-label=${
                toast.closeLabel ??
                (this.messages?.['toastCloseWithTitle'] &&
                typeof toast.message === 'string'
                  ? this.text('toastCloseWithTitle', { title: toast.message })
                  : this.text('toastClose'))
              }
              @click=${() => this.close(toast.id, 'user')}
            >
              ×
            </button>`
          : nothing
      }
      ${this.renderProgress(toast)}
    `;
  }

  override render() {
    const all = this.bound?.getSnapshot() ?? [];
    const shown = all.filter((toast) => toast.state !== 'queued');
    const waiting = all.length - shown.length;
    const newest = shown.length - 1;
    const depths = new Map(shown.map((toast, i) => [toast.id, newest - i]));
    const live = new Set(shown.map((toast) => toast.id));
    for (const key of this.rendered.keys())
      if (!live.has(key.split(':')[0]!)) this.rendered.delete(key);
    if (this.newestOnTop()) shown.reverse();
    const threshold = this.groupThreshold ?? 0;
    const merged = new Map<string, WarToastSnapshot[]>();
    if (threshold > 0)
      for (const toast of shown) {
        if (toast.groupId === undefined) continue;
        const list = merged.get(toast.groupId) ?? [];
        list.push(toast);
        merged.set(toast.groupId, list);
      }
    for (const [id, list] of merged)
      if (list.length < threshold || this.expandedGroups.has(id))
        merged.delete(id);
    const summarized = new Set<string>();
    const rows = shown.flatMap((toast) => {
      const id = toast.groupId;
      if (id === undefined || !merged.has(id))
        return [
          { key: toast.id, toast, group: undefined as string | undefined },
        ];
      if (summarized.has(id)) return [];
      summarized.add(id);
      return [{ key: `group:${id}`, toast, group: id }];
    });
    const styleLink =
      this.styleStrategy === 'link' && this.styleHref
        ? html`<link
            rel="stylesheet"
            href=${this.styleHref}
            nonce=${this.nonce || nothing}
          />`
        : nothing;
    return html`${styleLink}
      <div
        part="region"
        role="region"
        aria-label=${this.regionLabel ?? this.getAttribute('aria-label') ?? this.text('toastRegion')}
        lang=${this.localize.locale}
        dir=${this.localize.direction}
      >
        ${
          this.liveRegions === 'eager' ||
          (this.liveRegions === 'lazy' && this.liveUsed)
            ? html`<div
                  part="live"
                  class="live"
                  data-live="polite"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                ></div>
                <div
                  part="live"
                  class="live"
                  data-live="assertive"
                  role="alert"
                  aria-live="assertive"
                  aria-atomic="true"
                ></div>`
            : nothing
        }
        ${repeat(
          rows,
          (row) => row.key,
          (row, index) =>
            row.group === undefined
              ? this.renderToast(row.toast, depths.get(row.toast.id)!, index)
              : this.renderGroupSummary(row.group, merged.get(row.group)!),
        )}
        ${
          waiting
            ? html`<span part="queued"
                >${
                  waiting > this.counterMax
                    ? `${this.counterMax}+`
                    : this.text('toastQueued', { count: waiting })
                }</span
              >`
            : nothing
        }
      </div>`;
  }
}

defineWarElement('toaster', WarToaster);
