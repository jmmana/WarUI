import type { WarToggleChangeDetail } from './toggle-button-types.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseAnnounce } from './toggle-button-base-announce.js';

/** Pointer, keyboard, blur, click and slot handlers of the toggle button. */
export abstract class WarToggleButtonBaseHandlers extends WarToggleButtonBaseAnnounce {
  /** Records the pointer type of the last pointer press. @exception default-path */
  private readonly handlePointerDown = (event: PointerEvent): void => {
    const host = getToggleButtonHost(this);
    host.pointerType = event.pointerType || undefined;
  };
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const host = getToggleButtonHost(this);
    if ((event.key === 'Enter' || event.key === ' ') && event.repeat) {
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') host.keyActivation = true;
  };
  private readonly handleBlur = (): void => {
    const host = getToggleButtonHost(this);
    host.keyActivation = false;
    host.isTouched = true;
    host.syncFlags();
  };
  private readonly handleClick = (event: MouseEvent): void => {
    const host = getToggleButtonHost(this);
    const keyboard = host.keyActivation || event.detail === 0;
    host.keyActivation = false;
    if (host.hardDisabled || this.readOnly || this.loading) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (
      this.ignoreModifiers &&
      (event.ctrlKey || event.metaKey || event.altKey)
    ) {
      event.preventDefault();
      return;
    }
    const previous = host.pressedState;
    const next = !previous;
    const pointerType = keyboard ? undefined : host.pointerType;
    const detail: WarToggleChangeDetail = {
      ...(pointerType ? { pointerType } : {}),
      pressed: next,
      previousPressed: previous,
      value: host.valueFor(next),
      source: keyboard ? 'keyboard' : 'pointer',
    };
    if (!this.emit('input', detail, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (!this.emit('change', detail, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    // An exclusive group owns the selection, as it already does when releasing the others.
    if (!host.controlled || this.closest('war-toggle-group[exclusive]'))
      host.write(next);
    if (host.pressedState !== previous) {
      host.interacted = true;
      host.isDirty = true;
      host.record(previous, detail.source);
      host.syncFlags();
    }
  };
  private readonly onSlot = (event: Event): void => {
    const host = getToggleButtonHost(this);
    const slot = event.target as HTMLSlotElement;
    host.slotText = slot
      .assignedNodes({ flatten: true })
      .map((n) => n.textContent ?? '')
      .join('')
      .trim();
  };
}
