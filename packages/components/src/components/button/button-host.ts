/**
 * What the button's features share: the host type with its private state, the
 * per-host runtime record, dev warnings and the blocked/busy rules. Imported
 * only by features, so it never loads with the core.
 */
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { WarButton, WarButtonDevWarning } from './war-button.js';
import type { WarButtonActivateEvent } from './button-state.js';

/** The button as its features see it, private state included. */
export type ButtonHost = WarButton & {
  pending: boolean;
  disabledByForm: boolean;
  requestedState: 'idle' | 'loading' | 'success' | 'error' | undefined;
};

/** Per-host state shared by several features. */
export interface ButtonRuntime {
  cooling: boolean;
  feedback: 'success' | 'error' | undefined;
  feedbackText: string;
  spinnerShown: boolean;
  lockedWidth: number | undefined;
  pressing: boolean;
  armed: boolean;
  asking: boolean;
  checking: boolean;
  holdProgress: number;
  pointerType: WarButtonActivateEvent['pointerType'];
  swallowClick: boolean;
  lastAccepted: number;
  lastOutcome: boolean;
  approved: (() => void) | undefined;
  activation: AbortController | undefined;
  isLabelTruncated: boolean;
  isMultiline: boolean;
  tooltipOpen: boolean;
  tooltipDismissed: boolean;
  hasStartSlot: boolean;
  hasEndSlot: boolean;
  resolvedDir: 'ltr' | 'rtl';
  readonly tooltipId: string;
  readonly warnings: Set<string>;
}

const RUNTIMES = new WeakMap<Element, ButtonRuntime>();
let nextTooltipId = 0;

/** Returns the shared runtime record of a button, creating it on first use. */
export function getButtonRuntime(host: Element): ButtonRuntime {
  let runtime = RUNTIMES.get(host);
  if (!runtime) {
    runtime = {
      cooling: false,
      feedback: undefined,
      feedbackText: '',
      spinnerShown: false,
      lockedWidth: undefined,
      pressing: false,
      armed: false,
      asking: false,
      checking: false,
      holdProgress: 0,
      pointerType: 'virtual',
      swallowClick: false,
      lastAccepted: -Infinity,
      lastOutcome: false,
      approved: undefined,
      activation: undefined,
      isLabelTruncated: false,
      isMultiline: false,
      tooltipOpen: false,
      tooltipDismissed: false,
      hasStartSlot: false,
      hasEndSlot: false,
      resolvedDir: 'ltr',
      tooltipId: `war-btn-tip-${++nextTooltipId}`,
      warnings: new Set(),
    };
    RUNTIMES.set(host, runtime);
  }
  return runtime;
}

/** Returns the element that carries the button semantics inside the shadow root. */
export function getButtonBase(host: WarButton): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('[part=base]') ?? null;
}

/** Dispatches a composed `war-<name>` event through the host's own `emit`. */
export function emitButtonEvent<T>(
  host: WarButton,
  name: string,
  detail: T,
  options?: { cancelable?: boolean },
): boolean {
  return (
    host as unknown as {
      emit(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
    }
  ).emit(name, detail, options);
}

/** True while development warnings are on for buttons. */
export function isButtonDevelopment(host: WarButton): boolean {
  return (host.constructor as typeof WarButton).development || isDevMode();
}

/** Logs a development warning and reports it through the callback and event. */
export function emitButtonDevWarning(
  host: WarButton,
  warning: WarButtonDevWarning,
): void {
  if (!isButtonDevelopment(host)) return;
  devWarn('war-button', warning.message, true);
  host.onDevWarning?.(warning);
  emitButtonEvent(host, 'button-dev-warning', warning);
}

/** Emits a development warning once per host and signature. */
export function emitButtonDevWarningOnce(
  host: WarButton,
  signature: string,
  warning: WarButtonDevWarning,
): void {
  if (!isButtonDevelopment(host)) return;
  const { warnings } = getButtonRuntime(host);
  if (warnings.has(signature)) return;
  warnings.add(signature);
  emitButtonDevWarning(host, warning);
}

/** True when the button is disabled natively or by its form. */
export function isHardDisabled(host: WarButton): boolean {
  return host.disabled || (host as ButtonHost).disabledByForm;
}

/** True when the button stays focusable but blocks activation. */
export function isSoftDisabled(host: WarButton): boolean {
  return host.softDisabled || host.focusableWhenDisabled;
}

/** True while the button is loading or an activation is pending. */
export function isButtonBusy(host: WarButton): boolean {
  return host.loading || (host as ButtonHost).pending;
}

/** True when activation is blocked by a disabled, loading or cooling state. */
export function isButtonBlocked(host: WarButton): boolean {
  const { pending } = host as ButtonHost;
  return (
    isHardDisabled(host) ||
    isSoftDisabled(host) ||
    host.loading ||
    getButtonRuntime(host).cooling ||
    (pending && host.pendingPolicy === 'ignore') ||
    host.forcedState === 'disabled'
  );
}

/** True when a slot holds an element or non-blank text. */
export function hasSlotContent(slot: HTMLSlotElement | null): boolean {
  return Boolean(
    slot
      ?.assignedNodes({ flatten: false })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE &&
            (node.textContent?.trim() ?? '') !== ''),
      ),
  );
}

/** The trimmed text slotted into the default slot, or the host text before first render. */
export function getSlottedLabelText(host: WarButton): string {
  const slot = host.renderRoot?.querySelector<HTMLSlotElement>(
    'slot:not([name])',
  );
  const text = slot
    ?.assignedNodes({ flatten: true })
    .map((node) => node.textContent ?? '')
    .join('')
    .trim();
  return text || host.textContent?.trim() || '';
}

/** True when the visible label is hidden: `label-while-loading="hide"` while busy, or a circle. */
export function isLabelHidden(host: WarButton): boolean {
  return (
    (isButtonBusy(host) && host.labelWhileLoading === 'hide') ||
    getButtonBase(host)?.dataset['shape'] === 'circle'
  );
}

const BOUND = new WeakMap<Element, Set<string>>();

/** Adds listeners to the current base element, once per base element and key. */
export function bindBaseListeners(
  host: WarButton,
  key: string,
  listeners: Record<string, (event: Event) => void>,
): void {
  const base = getButtonBase(host);
  if (!base) return;
  let keys = BOUND.get(base);
  if (!keys) BOUND.set(base, (keys = new Set()));
  if (keys.has(key)) return;
  keys.add(key);
  for (const [type, listener] of Object.entries(listeners))
    base.addEventListener(type, listener);
}

/**
 * Points `aria-describedby` of the base element at every rendered
 * `[data-describes]` node, ordered by that attribute's value.
 */
export function syncDescribedBy(host: WarButton): void {
  const ids = [
    ...(host.renderRoot?.querySelectorAll<HTMLElement>('[data-describes]') ??
      []),
  ]
    .sort((a, b) => Number(a.dataset['describes']) - Number(b.dataset['describes']))
    .map((node) => node.id);
  const base = getButtonBase(host);
  if (ids.length) base?.setAttribute('aria-describedby', ids.join(' '));
  else base?.removeAttribute('aria-describedby');
}
