import { pushHistory, type PinRules, PIN_TYPES, PIN_CASES, PIN_VARIANTS, parseIndexes } from './pin-input-model.js';
import type { WarPinInputValueDetail } from './pin-input-types.js';
import { clamp, enumOr } from '../../base/variants.js';
import { MIN_LENGTH, MAX_LENGTH } from './pin-input-limits.js';
import { localizePinDigit } from './pin-input-i18n.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseTimers } from './pin-input-base-timers.js';

/** Completion, history and value rules of the pin input. */
export abstract class PinInputBaseValue extends PinInputBaseTimers {
  private async runComplete(value: string): Promise<void> {
    const host = getPinInputHost(this);
    if (host.verify) {
      host.state = 'verifying';
      host.lastError = undefined;
      let ok = false;
      try {
        ok = await host.verify(value);
      } catch (error) {
        ok = false;
        host.lastError =
          error instanceof Error ? error.message : 'Verification failed';
        this.emit<{ message: string }>('error', { message: host.lastError });
      }
      host.state = ok ? 'success' : 'error';
    }
    if (host.autoSubmit && host.state !== 'error') this.form?.requestSubmit();
  }


  /** Selects the whole code; the next typed text, paste or delete replaces it. */
  selectAll(): void {
    const host = getPinInputHost(this);
    if (this.single) this.cells[0]?.select();
    else if (this.chars.length > 0) host.allSelected = true;
    this.cells[this.single ? 0 : this.stop]?.focus();
  }


  /** Undoes the last change when `undoable` is on. */
  undo(): void {
    const host = getPinInputHost(this);
    const previous = host.past.pop();
    if (previous === undefined) return;
    host.future.push(host.value);
    this.restore(previous);
  }


  /** Redoes the last undone change. */
  redo(): void {
    const host = getPinInputHost(this);
    const next = host.future.pop();
    if (next === undefined) return;
    host.past = pushHistory(host.past, host.value, host.undoLimit);
    this.restore(next);
  }


  private restore(value: string): void {
    const host = getPinInputHost(this);
    host.value = value;
    host.allSelected = false;
    this.emit<WarPinInputValueDetail>('change', { value });
    this.syncInputs();
    host.focusCell(Math.min(this.chars.length, this.count - 1));
  }


  private get count(): number {
    const host = getPinInputHost(this);
    const length = Number(host.length);
    return clamp(
      Number.isFinite(length) ? Math.trunc(length) : 6,
      MIN_LENGTH,
      MAX_LENGTH,
    );
  }


  private get rules(): PinRules {
    const host = getPinInputHost(this);
    return {
      type: enumOr(host.type, PIN_TYPES, 'numeric'),
      charset: host.charset ?? '',
      letterCase: enumOr(host.letterCase, PIN_CASES, 'preserve'),
      exclude: host.exclude ?? '',
    };
  }


  private get chars(): string[] {
    const host = getPinInputHost(this);
    return Array.from(host.value);
  }


  private get single(): boolean {
    const host = getPinInputHost(this);
    return enumOr(host.variant, PIN_VARIANTS, 'boxes') === 'single';
  }


  private get glyph(): string | undefined {
    const host = getPinInputHost(this);
    if (host.mask === undefined || host.mask === 'false') return undefined;
    return Array.from(host.mask)[0] ?? '•';
  }


  private get masked(): boolean {
    const host = getPinInputHost(this);
    return this.glyph !== undefined && !host.revealed;
  }


  private get locked(): boolean {
    const host = getPinInputHost(this);
    return (
      host.disabled ||
      host.disabledByForm ||
      host.readonly ||
      this.lockedOut ||
      host.loading
    );
  }


  /** Index of the single tab stop: the first empty box, or the last one. */
  private get stop(): number {
    return Math.min(this.chars.length, this.count - 1);
  }


  /** Last box that can take focus. */
  private get reach(): number {
    const host = getPinInputHost(this);
    return host.focusFirstEmpty ? this.stop : this.count - 1;
  }


  private boxDisabled(index: number): boolean {
    const host = getPinInputHost(this);
    return parseIndexes(host.disabledBoxes).has(index + 1);
  }


  private get cells(): HTMLInputElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLInputElement>('[part=cell]'),
    );
  }


  private display(index: number): string {
    const host = getPinInputHost(this);
    const char = this.chars[index] ?? '';
    if (char && this.masked) return this.glyph ?? char;
    return localizePinDigit(char, host.localize.locale, host.numberingSystem);
  }


  private syncInputs(): void {
    const host = getPinInputHost(this);
    if (this.single) {
      const input = this.cells[0];
      if (input) input.value = host.value;
      return;
    }
    this.cells.forEach((input, index) => {
      input.value = this.display(index);
    });
  }
}
