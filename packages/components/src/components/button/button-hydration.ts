export type WarButtonPreHydrationPolicy = 'native' | 'replay' | 'block';

export interface WarButtonHydrationOptions {
  policy?: WarButtonPreHydrationPolicy;
  /** Captured clicks older than this are discarded. Defaults to 5000 ms. */
  replayWindowMs?: number;
  /** Fail open to native interaction after this delay. Defaults to 10000 ms. */
  timeoutMs?: number;
  /** Use native when the host framework already owns event replay. */
  onReplay?: (event: MouseEvent) => void;
}

export interface WarButtonHydrationController {
  hydrate(): void;
  dispose(): void;
}

const warButtonPendingHydration = new WeakMap<
  HTMLElement,
  WarButtonHydrationController
>();

/**
 * Attach before the framework hydrates its existing native button/link. Native
 * keyboard activation also produces click, so no parallel key replay is needed.
 * This bootstrap cannot capture input before it runs. Do not combine replay
 * with framework-owned event replay; choose native in that case.
 */
export function warButtonPrepareHydration(
  element: HTMLElement,
  options: WarButtonHydrationOptions = {},
): WarButtonHydrationController {
  const existing = warButtonPendingHydration.get(element);
  if (existing) return existing;
  const policy = options.policy ?? 'native';
  const replayWindowMs = options.replayWindowMs ?? 5000;
  const timeoutMs = options.timeoutMs ?? 10000;
  if (
    !Number.isFinite(replayWindowMs) ||
    replayWindowMs < 0 ||
    !Number.isFinite(timeoutMs) ||
    timeoutMs < 0
  )
    throw new RangeError('Hydration timeouts must be finite and nonnegative');
  if (policy === 'replay' && !options.onReplay)
    throw new TypeError('Replay requires an onReplay activation handler');
  let active = true;
  const previousAria = element.getAttribute('aria-disabled');
  const queue: { event: MouseEvent; captured: number }[] = [];
  const unavailable = () =>
    element.hasAttribute('disabled') ||
    element.hasAttribute('loading') ||
    element.getAttribute('aria-busy') === 'true' ||
    (policy === 'block'
      ? previousAria === 'true'
      : element.getAttribute('aria-disabled') === 'true');
  const listener = (event: MouseEvent) => {
    if (policy === 'native') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (policy === 'replay' && !unavailable())
      queue.push({ event, captured: Date.now() });
  };
  if (policy === 'block') element.setAttribute('aria-disabled', 'true');
  element.addEventListener('click', listener, true);
  const cleanup = () => {
    active = false;
    clearTimeout(timer);
    element.removeEventListener('click', listener, true);
    if (
      policy === 'block' &&
      element.getAttribute('aria-disabled') === 'true'
    ) {
      if (previousAria === null) element.removeAttribute('aria-disabled');
      else element.setAttribute('aria-disabled', previousAria);
    }
    warButtonPendingHydration.delete(element);
  };
  const timer = setTimeout(() => {
    cleanup();
    queue.length = 0;
  }, timeoutMs);
  const controller: WarButtonHydrationController = {
    hydrate() {
      element.dataset.warHydrated = 'true';
      if (!active) return;
      cleanup();
      const pending = queue.splice(0);
      for (const { event, captured } of pending) {
        if (
          Date.now() - captured <= replayWindowMs &&
          element.isConnected &&
          !unavailable()
        )
          options.onReplay?.(event);
      }
    },
    dispose() {
      if (active) cleanup();
      queue.length = 0;
    },
  };
  warButtonPendingHydration.set(element, controller);
  return controller;
}
