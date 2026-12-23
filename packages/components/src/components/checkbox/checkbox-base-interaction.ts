import type * as TriState from './features/tri-state.js';
import type * as Group from './features/group.js';
import type { WarCheckbox } from './war-checkbox.js';
import type { WarCheckboxCause, WarCheckboxContextMenuDetail } from './checkbox-types.js';
import { getCheckboxHost } from './checkbox-host.js';
import { CheckboxBaseGroup } from './checkbox-base-group.js';

/** Keyboard, pointer, focus and activation handling of the checkbox.
 *
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-input - Cancelable user input request.
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-change - State transition after it is applied, or controlled request.
 * @fires {CustomEvent<WarCheckboxMetricsDetail>} war-checkbox-metrics - Optional timing for group updates.
 */
export abstract class CheckboxBaseInteraction extends CheckboxBaseGroup {
  private onBlur(): void {
    const host = getCheckboxHost(this);
    host.touched = true;
    if (host.validateOn === 'blur') host.runValidation();
  }

  /** @exception sync-preventDefault: Enter and the group arrow keys are cancelled during the keydown dispatch. */
  private handleControlKeyDown(event: KeyboardEvent): void {
    const host = getCheckboxHost(this);
    if (event.isComposing || event.key === 'Process') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.activateWithCause('keyboard');
      return;
    }
    const members = host.getGroupMembers().filter(
      (member) => !getCheckboxHost(member).isDisabled(),
    );
    if (members.length < 2) return;
    const direction = this.getEffectiveDirection();
    const nextKey = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const previousKey = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (![nextKey, previousKey, 'ArrowDown', 'ArrowUp'].includes(event.key))
      return;
    event.preventDefault();
    const current = members.indexOf(this as unknown as WarCheckbox);
    const forward = event.key === nextKey || event.key === 'ArrowDown';
    members[
      (current + (forward ? 1 : -1) + members.length) % members.length
    ]?.focus();
  }

  /** Returns the text direction from the dir attribute, the computed style or the locale. @exception default-path */
  private getEffectiveDirection(): 'ltr' | 'rtl' {
    const host = getCheckboxHost(this);
    const explicit = this.getAttribute('dir');
    if (explicit === 'rtl') return 'rtl';
    if (explicit === 'ltr') return 'ltr';
    const computed =
      typeof getComputedStyle === 'function' ? getComputedStyle(this).direction : '';
    return computed === 'rtl' ? 'rtl' : host.localize.direction;
  }

  /** @exception sync-public-contract: callers read the active element right after focus(). */
  focus(options?: FocusOptions): void {
    this.renderRoot
      .querySelector<HTMLButtonElement>('[part="control"]')
      ?.focus(options);
  }

  /** @exception sync-public-contract: callers read `checked` and count events right after activate(). */
  activate(): void {
    this.activateWithCause('programmatic');
  }

  /** @exception sync-public-contract: the body of check(), uncheck(), toggle(), setIndeterminate(), reset() and selectGroup(). */
  private setState(
    checked: boolean,
    indeterminate: boolean,
    cause: WarCheckboxCause,
    requestInput = false,
  ): void {
    const host = getCheckboxHost(this);
    if (host.isDisabled() || (cause !== 'programmatic' && host.readOnly))
      return;
    if (checked === host.checked && indeterminate === host.indeterminate)
      return;
    if (
      checked &&
      !host.checked &&
      this.feature<typeof Group>('group')?.rejectsMaximum(this as unknown as WarCheckbox)
    )
      return;
    if (requestInput) this.feature<typeof Group>('group')?.capture(this as unknown as WarCheckbox);
    const detail = host.detail(checked, indeterminate, cause);
    const user = cause === 'pointer' || cause === 'keyboard';
    const shouldEmitInput = user || requestInput;
    if (shouldEmitInput && !this.emit('input', detail, { cancelable: true }))
      return;
    if (!host.controlled || !shouldEmitInput) {
      host.checked = checked;
      host.indeterminate = indeterminate;
    }
    this.emit('change', detail);
    if (host.announceChanges) {
      host.announcement = indeterminate
        ? host.localize.message('checkboxIndeterminate')
        : checked
          ? host.localize.message('checkboxChecked')
          : host.localize.message('checkboxUnchecked');
    }
    if (user) {
      host.dirty = true;
      host.serverError = '';
      if (host.validateOn === 'change') {
        host.validationAttempted = true;
        host.runValidation();
      }
    }
    this.feature<typeof Group>('group')?.sync(this as unknown as WarCheckbox);
    this.feature<typeof Group>('group')?.validateMinimum(this as unknown as WarCheckbox);
    if (host.name || host.parentId || host.childIds) host.emitGroupChange();
  }

  /** @exception sync-public-contract: the body of activate(), which changes the state before returning. */
  private activateWithCause(
    cause: 'pointer' | 'keyboard' | 'programmatic',
  ): void {
    const host = getCheckboxHost(this);
    if (cause === 'pointer' || cause === 'keyboard') {
      const now = Date.now();
      const threshold = Math.max(
        0,
        Math.min(5000, Number(host.activationThreshold) || 0),
      );
      if (host.debounceActivation && now - host.lastUserActivation < threshold)
        return;
      host.lastUserActivation = now;
    }
    if (cause === 'pointer') this.focus();
    let checked = !host.checked;
    let indeterminate = false;
    const cycle = host.triState
      ? this.feature<typeof TriState>('triState')?.next(this as unknown as WarCheckbox)
      : undefined;
    if (cycle) {
      checked = cycle.checked;
      indeterminate = cycle.indeterminate;
    } else if (host.indeterminate) checked = true;
    this.setState(checked, indeterminate, cause, cause === 'programmatic');
  }

  private onControlClick(event: MouseEvent): void {
    const host = getCheckboxHost(this);
    if (host.pointerMoved) {
      host.pointerMoved = false;
      host.pointerOrigin = null;
      return;
    }
    this.activateWithCause(event.detail ? 'pointer' : 'keyboard');
  }

  private onPointerDown(event: PointerEvent): void {
    const host = getCheckboxHost(this);
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('a,button,input,[role="button"]') &&
      !target.closest('[part="control"]')
    ) {
      host.pointerOrigin = null;
      host.pointerMoved = false;
      return;
    }
    host.pointerOrigin = { x: event.clientX, y: event.clientY };
    host.pointerMoved = false;
  }

  private onPointerMove(event: PointerEvent): void {
    const host = getCheckboxHost(this);
    if (!host.pointerOrigin) return;
    if (
      Math.hypot(
        event.clientX - host.pointerOrigin.x,
        event.clientY - host.pointerOrigin.y,
      ) > 8
    )
      host.pointerMoved = true;
  }

  private onLabelClick(event: MouseEvent): void {
    const host = getCheckboxHost(this);
    if (host.pointerMoved) {
      host.pointerMoved = false;
      host.pointerOrigin = null;
      return;
    }
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('a,button,input,[role="button"]')
    )
      return;
    this.activateWithCause('pointer');
  }

  /** @exception sync-preventDefault: the native menu can only be cancelled during the contextmenu dispatch. */
  private onContextMenu(event: MouseEvent): void {
    const host = getCheckboxHost(this);
    const allowed = this.emit(
      'context-menu',
      {
        clientX: event.clientX,
        clientY: event.clientY,
      } satisfies WarCheckboxContextMenuDetail,
      { cancelable: true },
    );
    if (host.preventContextMenu || !allowed) event.preventDefault();
  }
}
