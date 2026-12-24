/**
 * Repeats a held click once the button's code has settled, in the order of the
 * clicks. Code that did not come leaves what a native button or link would do.
 */
import { featureHooks } from '../../base/feature-hooks.js';
import type * as Click from './features/click.js';
import type { WarButton } from './war-button.js';

/** How long a held click waits for its code. */
export const WAIT_MS = 10_000;
const waiting = new WeakSet<WarButton>();
let queue: Promise<unknown> = Promise.resolve();

/** Waits for the code, then acts; one that fails does not stop those behind. */
export function handleRepeat(
  host: WarButton,
  event: Event,
  isHeld: boolean,
): void {
  if (isHeld) {
    // One send, however often it was pressed.
    if (waiting.has(host)) return;
    waiting.add(host);
  }
  const settled = new Promise<unknown>((end) => {
    setTimeout(end, WAIT_MS);
    void host.updateComplete.then(end, end);
  });
  queue = Promise.all([queue, settled]).then(() => {
    waiting.delete(host);
    if (!host.isConnected || host.disabled || host.loading) return;
    try {
      if (isHeld) handleAgain(host, event);
      else
        featureHooks
          .run!.featureModule<typeof Click>(host, 'click')
          ?.handleClick(host, event as MouseEvent);
    } catch (error) {
      reportError(error);
    }
  });
}

/** Whether the code this button acts with is in. */
function isReady(host: WarButton): boolean {
  const has = (name: string) => featureHooks.run!.featureModule(host, name);
  const { href, type } = host;
  return Boolean(
    has('click') &&
    (type === 'button' || has('type')) &&
    (href === undefined || has('href')),
  );
}

/** The same again, on the control as it is by now. */
function handleAgain(host: WarButton, event: Event): void {
  const control = host.control;
  const isGuarded =
    host.onBeforeActivate || host.confirmMode || host.holdToConfirmMs;
  // A confirmation that never came: doing nothing is the safe answer.
  if (!control || (!isReady(host) && isGuarded)) return;
  const again = new (event.constructor as typeof Event)(event.type, {
    key: (event as KeyboardEvent).key,
    bubbles: true,
    composed: true,
    cancelable: true,
  } as EventInit);
  const goesOn = control.dispatchEvent(Object.assign(again, { again: true }));
  if (goesOn && !isReady(host) && control.localName !== 'a') handleNative(host);
}

/** A throwaway native button or link, clicked beside the button. */
function handleNative(host: WarButton): void {
  const { href, type, name, value } = host;
  const native = host.ownerDocument.createElement(href ? 'a' : 'button');
  Object.assign(
    native,
    href ? { href, target: host.target ?? '' } : { type, name, value },
  );
  const form = host.getAttribute('form');
  if (form) native.setAttribute('form', form);
  host.after(native);
  native.click();
  native.remove();
}
