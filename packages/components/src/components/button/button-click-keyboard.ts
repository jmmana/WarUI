import { featureModule } from '../../base/features.js';
import { getButtonRuntime, isButtonBlocked } from './button-host.js';
import type { WarButton } from './war-button.js';
import type * as ConfirmMode from './features/confirm-mode.js';
import type * as PopupId from './features/popup-id.js';
import { handlePressStart, handlePressEnd } from './button-click-pointer.js';

/** Opens the popup on keyboard activation, else clicks. */
export function handleKeyboardActivation(host: WarButton): void {
  const popup = featureModule<typeof PopupId>(host, 'popupId');
  if (popup && host.popupId && !host.expanded)
    void popup.openPopup(host, 'first');
  else host.click();
}

/** Escape ends the press, arrows open a popup, Enter and Space press. */
export function handleKeydown(host: WarButton, event: KeyboardEvent): void {
  const runtime = getButtonRuntime(host);
  const blocked = isButtonBlocked(host);
  if (event.key === 'Escape') {
    handlePressEnd(host, false, event);
    featureModule<typeof ConfirmMode>(host, 'confirmMode')?.closeArmedConfirm(host, 'escape');
    return;
  }
  const popup = featureModule<typeof PopupId>(host, 'popupId');
  if (
    popup &&
    host.popupId &&
    !blocked &&
    (event.key === 'ArrowDown' || event.key === 'ArrowUp')
  ) {
    event.preventDefault();
    void popup.openPopup(host, event.key === 'ArrowDown' ? 'first' : 'last');
    return;
  }
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.key === 'Enter' && (event.currentTarget as Element).matches('a[href]')) {
    runtime.pointerType = 'keyboard';
    return;
  }
  event.preventDefault();
  if (blocked || event.isComposing) return;
  if (event.repeat && !(host.allowKeyRepeat && event.key === 'Enter')) return;
  if (!handlePressStart(host, 'keyboard', event)) return;
  if (event.key !== 'Enter' || host.holdToConfirmMs > 0) return;
  handlePressEnd(host, true, event);
  handleKeyboardActivation(host);
}

/** Space and Enter release the keyboard press and activate. */
export function handleKeyup(host: WarButton, event: KeyboardEvent): void {
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  if (!getButtonRuntime(host).pressing) return;
  handlePressEnd(host, true, event);
  handleKeyboardActivation(host);
}
