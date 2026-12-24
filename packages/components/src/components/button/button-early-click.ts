/**
 * A click made while the code that acts on it is still on its way. A submit,
 * reset or link click is held here; `button-early-repeat` repeats it once the
 * code has arrived. Any other button lets the click through at once, as the page
 * and a button group expect, and is activated afterwards.
 */
import { featureHooks } from '../../base/feature-hooks.js';
import type { WarButton } from './war-button.js';

/** Keeps a click, or the arrow key of a menu button, until it can be acted on. */
export function handleEarly(host: WarButton, event: Event): void {
  const control = host.control;
  const { key, ctrlKey, metaKey, shiftKey, altKey, isRepeat } =
    event as KeyboardEvent & { isRepeat?: boolean };
  if (isRepeat || !control || !event.composedPath().includes(control)) return;
  const isArrow = key === 'ArrowDown' || key === 'ArrowUp';
  if (event.type !== 'click' && !(isArrow && host.popupId)) return;
  const has = (name: string) => featureHooks.run!.featureModule(host, name);
  const { href, type } = host;
  const isReady = () =>
    !!has('click') &&
    (type === 'button' || !!has('type')) &&
    (href === undefined || !!has('href'));
  let isHeld = isArrow || type !== 'button' || href !== undefined;
  const isPending = featureHooks.run!.featuresLoading(host);
  if (!isPending && (!isHeld || isReady())) return;
  const isGuarded =
    host.onBeforeActivate || host.confirmMode || host.holdToConfirmMs;
  const isBlocked = host.disabled || host.loading || host.readOnly;
  if (href !== undefined && !host.navigate && !isBlocked && !isGuarded) {
    // A link already there does the browser's own part, modifiers and all.
    if (control.localName === 'a') isHeld = false;
    else if (ctrlKey || metaKey || shiftKey || altKey) {
      event.preventDefault();
      return void open(href, '_blank', 'noopener');
    }
  }
  if (!isHeld && has('click')) return;
  if (isHeld) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  const held = { isHeld, isReady, isGuarded };
  void import('./button-early-repeat.js').then(
    (module) => module.handleRepeat(host, event, held),
    () => {
      // Not even this arrived: the browser's own action, unless one must confirm.
      if (!isHeld || isGuarded) return;
      if (href) location.assign(href);
      else if (type !== 'button')
        host.form?.[type === 'reset' ? 'reset' : 'requestSubmit']();
    },
  );
}
