/**
 * A click made while the code that acts on it is still on its way. A submit,
 * reset or link click is held and repeated once that code has arrived, so
 * everything happens in the usual order. Any other button lets the click through
 * at once, as the page and a button group expect, and is activated afterwards.
 * Waiting clicks keep their order across buttons.
 */
import { featureHooks } from '../../base/feature-hooks.js';
import type * as Click from './features/click.js';
import type { WarButton } from './war-button.js';

const waiting = new WeakSet<WarButton>();
let queue: Promise<unknown> = Promise.resolve();

/** Keeps a click on the control until the button can act on it. */
export function handleEarlyClick(host: WarButton, event: MouseEvent): void {
  const control = host.control;
  if (!control || !event.composedPath().includes(control)) return;
  const runtime = featureHooks.run!;
  if (!runtime.featuresLoading(host)) return;
  const isHeld = host.type !== 'button' || host.href !== undefined;
  // With its own listeners in place, a plain button answers this click itself.
  if (!isHeld && runtime.featureModule(host, 'click')) return;
  if (isHeld) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  handleSettled(host, () => {
    if (isHeld) return host.click();
    runtime
      .featureModule<typeof Click>(host, 'click')
      ?.handleClick(host, event);
  });
}

/** Keeps the arrow key that opens a menu button's popup, and presses it again. */
export function handleEarlyArrow(host: WarButton, event: KeyboardEvent): void {
  const { key } = event;
  if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
  if (!host.popupId || !featureHooks.run!.featuresLoading(host)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  handleSettled(host, () => {
    const again = { key, bubbles: true, composed: true, cancelable: true };
    host.control?.dispatchEvent(new KeyboardEvent('keydown', again));
  });
}

/** Acts once per button when its code is in, after the clicks made before. */
function handleSettled(host: WarButton, act: () => void): void {
  if (waiting.has(host)) return;
  waiting.add(host);
  queue = Promise.all([queue, host.updateComplete]).then(() => {
    waiting.delete(host);
    if (host.isConnected && !host.disabled && !host.loading) act();
  });
}
