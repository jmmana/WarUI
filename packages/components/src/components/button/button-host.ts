/**
 * Plumbing the button's features share: the host type with its private state,
 * the per-host runtime record, events, listeners, inline styles, development
 * warnings and the blocked/busy rules. Imported only by features, so it never
 * loads with the core.
 */
import { isDevMode } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type { WarButton, WarButtonDevWarning } from './war-button.js';
import type { WarButtonActivateEvent } from './button-state.js';
import type { ResolvedButtonProviderConfig } from './button-config.js';
import type * as Development from './features/development.js';

/** The private reactive state the core declares for its features. */
export interface ButtonState {
  isPending: boolean;
  isDisabledByForm: boolean;
  requestedState: 'idle' | 'loading' | 'success' | 'error' | undefined;
}

/** Returns the private reactive state of a button. */
export function getButtonState(host: WarButton): ButtonState {
  return host as unknown as ButtonState;
}

/** Per-host state shared by several features; every field starts unset. */
export interface ButtonRuntime {
  id?: string;
  ripples?: { live: HTMLElement[]; pool: HTMLElement[] };
  hold?: { progress: number; timer?: ReturnType<typeof setInterval> };
  cooling?: boolean;
  feedback?: 'success' | 'error';
  feedbackText?: string;
  spinnerShown?: boolean;
  lockedWidth?: number;
  pressing?: boolean;
  outside?: boolean;
  armed?: boolean;
  asking?: boolean;
  checking?: boolean;
  pointerType?: WarButtonActivateEvent['pointerType'];
  swallowClick?: boolean;
  lastAccepted?: number;
  lastOutcome?: boolean;
  approved?: () => void;
  submitting?: boolean;
  activation?: AbortController;
  isLabelTruncated?: boolean;
  isMultiline?: boolean;
  tooltipOpen?: boolean;
  tooltipDismissed?: boolean;
  hasStartSlot?: boolean;
  hasEndSlot?: boolean;
  resolvedDir?: 'ltr' | 'rtl';
  provider?: ResolvedButtonProviderConfig;
}

const RUNTIMES = new WeakMap<Element, ButtonRuntime>();
let nextId = 0;

/** Returns the shared runtime record of a button, creating it on first use. */
export function getButtonRuntime(host: Element): ButtonRuntime {
  let runtime = RUNTIMES.get(host);
  if (!runtime) RUNTIMES.set(host, (runtime = {}));
  return runtime;
}

/** Returns the id prefix of a button's internal parts (tooltips, description). */
export function getButtonId(host: Element): string {
  return (getButtonRuntime(host).id ??= `war-btn-tip-${++nextId}`);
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

/**
 * Emits a development warning through the development feature, loading it
 * first when needed; `signature` emits it once per host. Nothing in production.
 */
export function emitDevWarning(
  host: WarButton,
  warning: WarButtonDevWarning,
  signature?: string,
): void {
  if (!isButtonDevelopment(host)) return;
  const emit = (module: typeof Development | undefined) =>
    module?.emitWarning(host, warning, signature);
  const loaded = featureModule<typeof Development>(host, 'development');
  if (loaded) emit(loaded);
  else void loadFeature<typeof Development>(host, 'development').then(emit);
}

/** True when the button is disabled natively or by its form. */
export function isHardDisabled(host: WarButton): boolean {
  return host.disabled || getButtonState(host).isDisabledByForm;
}

/** True when the button stays focusable but blocks activation. */
export function isSoftDisabled(host: WarButton): boolean {
  return host.softDisabled || host.focusableWhenDisabled;
}

/** True while the button is loading or an activation is pending. */
export function isButtonBusy(host: WarButton): boolean {
  return host.loading || getButtonState(host).isPending;
}

/** True when activation is blocked by a disabled, loading or cooling state. */
export function isButtonBlocked(host: WarButton): boolean {
  const { isPending } = getButtonState(host);
  return (
    isHardDisabled(host) ||
    isSoftDisabled(host) ||
    host.loading ||
    Boolean(getButtonRuntime(host).cooling) ||
    (isPending && host.pendingPolicy === 'ignore') ||
    host.forcedState === 'disabled'
  );
}

const BOUND = new WeakMap<EventTarget, Set<string>>();

/** Adds listeners to an element once per element and key. */
export function applyListeners(
  target: EventTarget | null | undefined,
  key: string,
  listeners: Record<string, (event: Event) => void>,
): void {
  if (!target) return;
  let keys = BOUND.get(target);
  if (!keys) BOUND.set(target, (keys = new Set()));
  if (keys.has(key)) return;
  keys.add(key);
  for (const [type, listener] of Object.entries(listeners))
    target.addEventListener(type, listener);
}

/** Adds listeners to the current base element, once per base element and key. */
export function applyBaseListeners(
  host: WarButton,
  key: string,
  listeners: Record<string, (event: Event) => void>,
): void {
  applyListeners(getButtonBase(host), key, listeners);
}

const BASE_STYLES = new WeakMap<
  Element,
  Map<string, Record<string, string | undefined>>
>();

/**
 * Sets the inline custom properties one feature owns on the base element and
 * keeps the other features' ones; a later declared feature wins a shared name.
 */
export function setBaseStyles(
  host: WarButton,
  owner: string,
  styles: Record<string, string | undefined>,
): void {
  let owners = BASE_STYLES.get(host);
  if (!owners) BASE_STYLES.set(host, (owners = new Map()));
  owners.set(owner, styles);
  const order = Object.keys((host.constructor as typeof WarButton).features);
  const merged: Record<string, string> = {};
  for (const name of [...owners.keys()].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b),
  ))
    for (const [property, value] of Object.entries(owners.get(name) ?? {}))
      if (value) merged[property] = value;
  const text = Object.entries(merged)
    .map(([property, value]) => `${property}:${value};`)
    .join('');
  const base = getButtonBase(host);
  if (!base) return;
  if (!text) base.removeAttribute('style');
  else if (base.getAttribute('style') !== text) base.setAttribute('style', text);
}

/** The text of the light DOM nodes in the default slot. */
export function getSlottedLabelText(host: WarButton): string {
  let text = '';
  for (const node of host.childNodes)
    if (!(node instanceof Element && node.slot)) text += node.textContent ?? '';
  return text.trim();
}

/** True when the visible label is hidden (`label-while-loading="hide"` or a circle). */
export function isLabelHidden(host: WarButton): boolean {
  return (
    (isButtonBusy(host) && host.labelWhileLoading === 'hide') ||
    getButtonBase(host)?.dataset['shape'] === 'circle'
  );
}

/** Points `aria-describedby` at every rendered part marked `data-describes`, in order. */
export function syncDescribedBy(host: WarButton): void {
  const ids = [
    ...(host.renderRoot?.querySelectorAll<HTMLElement>('[data-describes]') ??
      []),
  ]
    .sort((a, b) => +a.dataset['describes']! - +b.dataset['describes']!)
    .map((part) => part.id)
    .join(' ');
  const base = getButtonBase(host);
  if (!base) return;
  if (ids) base.setAttribute('aria-describedby', ids);
  else base.removeAttribute('aria-describedby');
}

/** Replaces a changed property value that is not one of `options` with `fallback`. */
export function applyEnumFallback(
  host: WarButton,
  changed: Map<PropertyKey, unknown>,
  prop: keyof WarButton & string,
  options: readonly string[],
  fallback: string | undefined,
): void {
  const values = host as unknown as Record<string, unknown>;
  if (changed.has(prop)) values[prop] = enumOr(values[prop], options, fallback);
}

/**
 * Calls `callback` when one of `attributes` changes on the host or an
 * ancestor; returns the function that stops watching.
 */
export function createAncestorObserver(
  host: WarButton,
  attributes: string[],
  callback: () => void,
): () => void {
  if (typeof MutationObserver === 'undefined') return () => undefined;
  const observer = new MutationObserver(callback);
  for (
    let node: Element | null = host;
    node;
    node = node.parentElement
  )
    observer.observe(node, { attributes: true, attributeFilter: attributes });
  return () => observer.disconnect();
}

/** Warns when a modifier (`dashed`, `cta`) is set on the variant it cannot style. */
export function emitModifierVariantWarning(
  host: WarButton,
  changed: Map<PropertyKey, unknown>,
  prop: 'dashed' | 'cta',
  bad: string,
  hint: string,
): void {
  if (
    (changed.has(prop) || changed.has('variant') || changed.has('appearance')) &&
    host[prop] &&
    host.resolvedVariant === bad
  )
    emitDevWarning(host, {
      code: `${prop}-with-${bad}`,
      prop,
      value: bad,
      suggestion: hint.split('"')[0] ?? '',
      message: `${prop} cannot be combined with variant="${bad}" and will be ignored; use variant="${hint}".`,
    });
}
