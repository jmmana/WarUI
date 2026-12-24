/**
 * A click made while the code that acts on it is still on its way. A submit,
 * reset or link click is held here; `button-early-repeat` repeats it once the
 * code has arrived. Any other button lets the click through at once, as the page
 * and a button group expect, and is activated afterwards.
 */
import { featureHooks } from '../../base/feature-hooks.js';
import type * as Repeat from './button-early-repeat.js';
import type { WarButton } from './war-button.js';

let repeat: Promise<typeof Repeat> | undefined;

/** Keeps a click, or the arrow key of a menu button, until it can be acted on. */
export function handleEarly(host: WarButton, event: Event): void {
  const control = host.control;
  const { key, ctrlKey, metaKey, shiftKey, again } = event as KeyboardEvent & {
    again?: boolean;
  };
  if (again || !control || !event.composedPath().includes(control)) return;
  const isArrow = /^Arrow[DU]/.test(key);
  // Only a `keydown` has a key.
  if (key && !(isArrow && host.popupId)) return;
  const has = (name: string) => featureHooks.run!.featureModule(host, name);
  const { href, type } = host;
  let isHeld = isArrow || type !== 'button' || href !== undefined;
  const isPending = featureHooks.run!.featuresLoading(host);
  const isReady =
    !isPending &&
    (!isHeld ||
      (has('click') &&
        (type === 'button' || has('type')) &&
        (href === undefined || has('href'))));
  if (isReady) return;
  const isGuarded =
    host.onBeforeActivate || host.confirmMode || host.holdToConfirmMs;
  // A disabled control sends no click, and a disabled link has no `href`.
  if (
    href !== undefined &&
    !(host.navigate || host.readOnly || host.loading || isGuarded)
  ) {
    // A link already there does the browser's own part, modifiers and all.
    if (control.localName === 'a') isHeld = false;
    else if (ctrlKey || metaKey || shiftKey) {
      event.preventDefault();
      return void open(href, '_blank', 'noopener');
    }
  }
  if (!isHeld && has('click')) return;
  if (isHeld) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  // One promise for all: separate imports may settle out of the order of the clicks.
  void (repeat ??= import('./button-early-repeat.js')).then(
    (module) => module.handleRepeat(host, event, isHeld),
    () => {
      // Not even this arrived: the browser's own action, unless one must confirm.
      if (!isHeld || isGuarded) return;
      if (href) location.href = href;
      else if (type === 'submit') host.form?.requestSubmit();
    },
  );
}
