import { clamp } from '../../base/variants.js';
import { pushHistory, filterText, placeChars } from './pin-input-model.js';
import type { WarPinInputValueDetail, WarPinInputRejectDetail } from './pin-input-types.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseValue } from './pin-input-base-value.js';

/** Cell editing, commit and code setting of the pin input. */
export abstract class PinInputBaseEditing extends PinInputBaseValue {
  private focusCell(index: number): void {
    const host = getPinInputHost(this);
    host.cells[clamp(index, 0, host.count - 1)]?.focus();
  }


  private commit(next: string[], focusIndex: number): void {
    const host = getPinInputHost(this);
    const value = next.join('');
    if (value !== host.value) {
      const wasComplete = this.complete;
      if (host.undoable) {
        host.past = pushHistory(host.past, host.value, host.undoLimit);
        host.future = [];
      }
      host.value = value;
      this.emit<{ value: string; complete: boolean }>('input', {
        value,
        complete: this.complete,
      });
      this.emit<WarPinInputValueDetail>('change', { value });
      if (!wasComplete && this.complete) {
        this.emit<WarPinInputValueDetail>('complete', { value });
        host.interact('complete');
        if (host.validateOn === 'complete') host.gate = true;
        void host.runComplete(value);
      }
      if (host.validateOn === 'input') host.gate = true;
      if (host.state === 'error' || host.state === 'success')
        host.state = 'idle';
    }
    host.allSelected = false;
    host.syncInputs();
    this.focusCell(focusIndex);
  }


  private reject(): void {
    const host = getPinInputHost(this);
    this.emit<WarPinInputRejectDetail>('reject', { reason: 'charset' });
    host.interact('reject');
  }


  /** Replaces the whole code with a pasted or autofilled text. */
  private setCode(text: string): void {
    const host = getPinInputHost(this);
    const { chars, rejected } = filterText(
      normalizeDigits(text.slice(0, host.maxPaste)),
      host.rules,
    );
    if (rejected) {
      this.reject();
      host.syncInputs();
      if (host.autoFocus) this.focus();
      return;
    }
    const next = chars.slice(0, host.count);
    this.commit(next, Math.min(next.length, host.count - 1));
  }


  private typeAt(index: number, input: string): void {
    const host = getPinInputHost(this);
    const text = normalizeDigits(input);
    const { chars, rejected } = filterText(text, host.rules);
    if (rejected) this.reject();
    if (chars.length > 1) return this.setCode(text);
    if (chars.length === 0) return host.syncInputs();
    const replaceAll = host.allSelected;
    const at = replaceAll ? 0 : Math.min(index, host.chars.length);
    const next = placeChars(
      replaceAll ? [] : host.chars,
      at,
      chars,
      host.overwrite,
      host.count,
    );
    this.commit(next, host.autoAdvance ? at + 1 : at);
  }
}
