import { logEvent } from '../../base/event-log.js';
import type {
  WarInputGroupSource,
  WarInputGroupChangeDetail,
} from './input-group-types.js';
import {
  patterns,
  formatPhone,
  type WarInputGroupValues,
  formatColor,
  parseColor,
  type WarInputGroupPart,
} from './input-group-model.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseValues } from './input-group-base-values.js';

/** Event emission and part editing flow of the input group. */
export abstract class WarInputGroupBaseEditing extends WarInputGroupBaseValues {
  private timer?: ReturnType<typeof setTimeout>;
  private lastEmit = 0;
  // ---- editing -------------------------------------------------------------

  private fire(name: string, detail: unknown, cancelable = false): boolean {
    const host = getInputGroupHost(this);
    logEvent(
      host.eventLog,
      name,
      detail,
      this.clock ? this.clock() : Date.now(),
    );
    return this.emit(name, detail, { cancelable });
  }
  private detail(
    part: string,
    source: WarInputGroupSource,
    values = this.values,
  ): WarInputGroupChangeDetail {
    return { value: this.value, values, part, source };
  }
  private transform(value: string, part: string): string {
    let next = patterns.get(this.pattern)?.normalize?.(value, part) ?? value;
    if (this.pattern === 'phone' && part === 'number')
      next = formatPhone(next, this.values.country ?? 'US');
    if (this.pattern === 'otp') next = next.slice(-1);
    for (const run of this.transforms ?? []) next = run(next, part);
    return next;
  }
  /** Writes one part, keeps linked parts in step and records history. */
  private write(part: string, value: string): void {
    const host = getInputGroupHost(this);
    const before = this.values;
    const old = before[part] ?? '';
    if (old === value) return;
    if (this.history) {
      host.undoStack.push(before);
      host.redoStack = [];
    }
    const next: WarInputGroupValues = { [part]: value };
    if (this.pattern === 'quantity')
      next[part === 'slider' ? 'quantity' : 'slider'] = value;
    if (this.pattern === 'date') {
      if (part === 'picker') next.text = value;
      else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) next.picker = value;
    }
    if (this.pattern === 'color') {
      if (part === 'swatch') next.color = formatColor(value, this.colorFormat);
      else if (parseColor(value)) next.swatch = parseColor(value);
    }
    if (this.partErrors?.[part]) {
      const rest = { ...this.partErrors };
      delete rest[part];
      this.partErrors = Object.keys(rest).length ? rest : undefined;
    }
    host.changes.push(
      host.text('inputGroupChanged', { name: part, from: old, to: value }),
    );
    this.values = next;
    host.save();
  }
  private handlePartInput(part: WarInputGroupPart, target: HTMLInputElement): void {
    const host = getInputGroupHost(this);
    const value = this.transform(target.value, part.name);
    if (this.controlled) {
      const proposed = { ...this.values, [part.name]: value };
      target.value = host.partValue(part);
      this.fire('input', {
        value: this.format?.(proposed) ?? value,
        values: proposed,
        part: part.name,
        source: 'user',
      });
      return;
    }
    if (target.value !== value) target.value = value;
    this.write(part.name, value);
    host.outcome = '';
    this.schedule(part.name);
    if (this.range) {
      const [from, to] = this.parts.map((p) => this.values[p.name] ?? '');
      this.fire('range-change', {
        from,
        to,
        valid: !(from && to && Number(from) > Number(to)),
      });
    }
    if (this.autoAdvance || this.pattern === 'otp') {
      if (part.maxLength && value.length >= part.maxLength) host.move(1);
      if (this.pattern === 'otp' && this.value.length === this.length && value)
        this.fire('complete', { value: this.value });
    }
    void host.updateSuggestions(value);
  }
  private schedule(part: string): void {
    const send = () => {
      this.lastEmit = this.clock ? this.clock() : Date.now();
      this.fire('input', this.detail(part, 'user'));
    };
    if (this.debounce) {
      clearTimeout(this.timer);
      this.timer = setTimeout(send, this.debounce);
    } else if (this.throttle) {
      const now = this.clock ? this.clock() : Date.now();
      if (now - this.lastEmit >= this.throttle) send();
    } else send();
  }
  private onPartChange(part: WarInputGroupPart): void {
    const host = getInputGroupHost(this);
    host.isTouched = true;
    const detail = this.detail(part.name, 'user');
    this.fire('part-change', detail);
    this.fire('change', detail);
    this.requestUpdate();
  }
}
