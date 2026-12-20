import { filterText, stepIndex, PIN_BACKSPACE } from './pin-input-model.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { enumOr } from '../../base/variants.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseEditing } from './pin-input-base-editing.js';

/** Input, paste, focus and keyboard handlers of the pin input. */
export abstract class PinInputBaseHandlers extends PinInputBaseEditing {
  private removeAt(index: number, focusIndex: number): void {
    const host = getPinInputHost(this);
    const next = host.chars;
    next.splice(index, 1);
    host.commit(next, focusIndex);
  }


  private readonly handleCellInput = (event: Event, index: number): void => {
    const host = getPinInputHost(this);
    if (host.composing) return;
    const input = event.target as HTMLInputElement;
    if (host.locked) return host.syncInputs();
    const old = host.display(index);
    const raw = input.value;
    if (raw === '' && host.allSelected) return host.commit([], 0);
    if (raw === '') return old ? this.removeAt(index, index) : undefined;
    let typed = raw;
    if (old && raw.length > old.length) {
      if (raw.startsWith(old)) typed = raw.slice(old.length);
      else if (raw.endsWith(old)) typed = raw.slice(0, raw.length - old.length);
    }
    host.typeAt(index, typed);
  };


  private readonly handleSingleInput = (event: Event): void => {
    const host = getPinInputHost(this);
    if (host.composing) return;
    if (host.locked) return host.syncInputs();
    const { chars, rejected } = filterText(
      normalizeDigits((event.target as HTMLInputElement).value),
      host.rules,
    );
    if (rejected) host.reject();
    host.commit(chars.slice(0, host.count), host.count - 1);
    host.syncInputs();
  };


  private readonly handleCompositionEnd = (
    event: Event,
    index: number,
  ): void => {
    const host = getPinInputHost(this);
    host.composing = false;
    if (host.single) this.handleSingleInput(event);
    else this.handleCellInput(event, index);
  };


  private readonly handlePaste = (event: ClipboardEvent): void => {
    const host = getPinInputHost(this);
    event.preventDefault();
    host.interact('paste');
    if (host.locked) return;
    host.setCode(event.clipboardData?.getData('text') ?? '');
  };


  private readonly handleFocus = (event: FocusEvent, index: number): void => {
    const host = getPinInputHost(this);
    if (host.single) return;
    if (host.focusFirstEmpty && index > host.stop)
      return host.focusCell(host.stop);
    (event.target as HTMLInputElement).select();
  };


  private readonly handleKeydown = (
    event: KeyboardEvent,
    index: number,
  ): void => {
    const host = getPinInputHost(this);
    if (event.isComposing || event.altKey) return;
    if (event.ctrlKey || event.metaKey) return this.handleShortcut(event);
    const rtl = host.localize.direction === 'rtl';
    const last = host.reach;
    const move = (target: number): void => {
      event.preventDefault();
      host.allSelected = false;
      host.focusCell(Math.min(target, last));
    };
    const step = (direction: 1 | -1): void =>
      move(
        stepIndex(index, direction, last, host.wrap, (box) =>
          host.boxDisabled(box),
        ),
      );
    if (event.key === 'Home' && !host.single) return move(0);
    if (event.key === 'End' && !host.single) return move(last);
    if (host.single) return;
    if (event.key === 'ArrowLeft') return step(rtl ? 1 : -1);
    if (event.key === 'ArrowRight') return step(rtl ? -1 : 1);
    if (event.key !== 'Backspace' && event.key !== 'Delete') return;
    event.preventDefault();
    if (host.locked) return;
    if (host.allSelected) return host.commit([], 0);
    const length = host.chars.length;
    if (event.key === 'Delete') {
      if (index < length) this.removeAt(index, index);
    } else if (index < length) {
      this.removeAt(
        index,
        enumOr(host.backspace, PIN_BACKSPACE, 'back') === 'stay'
          ? index
          : Math.max(index - 1, 0),
      );
    } else if (length > 0) this.removeAt(length - 1, length - 1);
  };


  private handleShortcut(event: KeyboardEvent): void {
    const host = getPinInputHost(this);
    const key = event.key.toLowerCase();
    if (key === 'a') {
      event.preventDefault();
      this.selectAll();
    } else if (host.undoable && !host.locked && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'y' || event.shiftKey) this.redo();
      else this.undo();
    } else if (key === 'backspace' && !host.locked && !host.single) {
      event.preventDefault();
      host.commit([], 0);
    }
  }


  private readonly handleCopy = (event: ClipboardEvent): void => {
    const host = getPinInputHost(this);
    if (host.single && host.allowCopy) return;
    event.preventDefault();
    if (!host.allowCopy || host.masked) return;
    event.clipboardData?.setData('text/plain', host.value);
    if (event.type === 'cut' && !host.locked) host.commit([], 0);
  };


  private readonly handleDrag = (event: DragEvent): void => {
    const host = getPinInputHost(this);
    if (!host.allowCopy) event.preventDefault();
  };


  private readonly handleFocusOut = (event: FocusEvent): void => {
    const host = getPinInputHost(this);
    const next = event.relatedTarget as Node | null;
    if (!next || !this.renderRoot.contains(next)) {
      host.interact('blur');
      host.allSelected = false;
      if (host.validateOn === 'blur') host.gate = true;
    }
  };


  private get keyboard(): string {
    const host = getPinInputHost(this);
    const hint = host.inputMode;
    if (hint && hint !== 'auto') return hint;
    return host.rules.type === 'numeric' ? 'numeric' : 'text';
  }
}
