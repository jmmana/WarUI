import {
  type WarInputGroupValues,
  type WarInputGroupPart,
  patterns,
  toE164,
} from './input-group-model.js';
import { baseTag } from './input-group-tag.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseLocale } from './input-group-base-locale.js';

/** Part values, value accessors, undo history and persistence of the input group. */
export abstract class WarInputGroupBaseValues extends WarInputGroupBaseLocale {
  private data: WarInputGroupValues = {};
  private initial: WarInputGroupValues = {};
  private undoStack: WarInputGroupValues[] = [];
  private redoStack: WarInputGroupValues[] = [];
  private changes: string[] = [];
  // ---- parts and values ----------------------------------------------------

  /** The controls the group renders, after schema and pattern. */
  get parts(): readonly WarInputGroupPart[] {
    if (this.inputs) return this.inputs;
    if (this.schema) return this.schema.fields;
    if (this.pattern === 'otp')
      return Array.from({ length: this.length }, (_, i) => ({
        name: `d${i + 1}`,
        label: `Digit ${i + 1}`,
        maxLength: 1,
        inputmode: 'numeric',
        autocomplete: i ? 'off' : 'one-time-code',
        width: '2.5rem',
      }));
    const definition = patterns.get(this.pattern);
    if (!definition)
      return [
        {
          name: 'value',
          type: this.revealable ? 'password' : 'text',
        },
      ];
    return definition.parts.map((part) => {
      if (this.pattern === 'currency' && part.name === 'currency') {
        const list = this.currencies ?? this.units;
        return list
          ? {
              ...part,
              options: list.map((v) => ({ value: v, label: v })),
              value: list[0],
            }
          : { ...part, value: this.currency || part.value };
      }
      if (part.name === 'country')
        return { ...part, value: this.defaultCountry };
      if (part.name === 'protocol') {
        const list = this.protocols ?? ['https://', 'http://'];
        return {
          ...part,
          options: list.map((v) => ({ value: v, label: v })),
          value: list[0],
        };
      }
      if (part.name === 'slider' || part.name === 'quantity')
        return { ...part, min: this.min ?? 0, max: this.max ?? 100 };
      return part;
    });
  }
  private partValue(part: WarInputGroupPart): string {
    return this.data[part.name] ?? part.value ?? '';
  }
  /** Value of every part by name. */
  get values(): WarInputGroupValues {
    return Object.fromEntries(
      this.parts.map((part) => [part.name, this.partValue(part)]),
    );
  }
  set values(next: WarInputGroupValues) {
    const old = this.values;
    this.data = { ...this.data, ...next };
    this.requestUpdate('values', old);
  }
  /** The combined value of the group. */
  get value(): string {
    const values = this.values;
    if (this.format) return this.format(values);
    if (this.pattern === 'tags') return this.tags.join(',');
    if (this.pattern === 'otp') return Object.values(values).join('');
    if (this.pattern === 'phone')
      return toE164(values.number ?? '', values.country ?? 'US');
    if (this.pattern === 'url')
      return values.host ? `${values.protocol}${values.host}` : '';
    if (this.pattern === 'date') return values.text ?? '';
    if (this.pattern === 'quantity') return values.quantity ?? '';
    if (this.pattern === 'color') return values.color ?? '';
    return this.parts
      .map((part) => values[part.name] ?? '')
      .filter(Boolean)
      .join(this.combine);
  }
  set value(next: string) {
    const parts = this.parts;
    if (this.pattern === 'tags') {
      this.tags = next ? next.split(',') : [];
      return;
    }
    if (this.parse) this.values = this.parse(next);
    else if (this.pattern === 'otp')
      this.values = Object.fromEntries(
        parts.map((part, i) => [part.name, next[i] ?? '']),
      );
    else if (this.pattern === 'date') this.values = { text: next };
    else if (parts.length === 1) this.values = { [parts[0]!.name]: next };
    else {
      const split = next.split(this.combine);
      this.values = Object.fromEntries(
        parts.map((part, i) => [part.name, split[i] ?? '']),
      );
    }
  }
  /** `true` when any part differs from its starting value. */
  get dirty(): boolean {
    return this.parts.some(
      (part) =>
        this.partValue(part) !== (this.initial[part.name] ?? part.value ?? ''),
    );
  }
  get touched(): boolean {
    const host = getInputGroupHost(this);
    return host.isTouched;
  }
  /** Sets one part (`setValue('city', 'Cali')`) or the whole value. */
  setValue(partOrValue: string, value?: string): void {
    const host = getInputGroupHost(this);
    if (value === undefined) this.value = partOrValue;
    else host.write(partOrValue, value);
    const part = value === undefined ? '' : partOrValue;
    host.fire('change', host.detail(part, 'api'));
  }
  clear(): void {
    const host = getInputGroupHost(this);
    if (this.disabled || this.readOnly) return;
    for (const part of this.parts)
      if (!part.options && part.type !== 'color') host.write(part.name, '');
    this.tags = [];
    host.fire('change', host.detail('', 'user'));
    host.focusPart();
  }
  reset(): void {
    const host = getInputGroupHost(this);
    this.data = { ...this.initial };
    this.partErrors = undefined;
    host.isTouched = false;
    this.tags = [];
    host.outcome = '';
    this.requestUpdate();
    host.fire('change', host.detail('', 'reset'));
  }
  undo(): void {
    const previous = this.undoStack.pop();
    if (!previous) return;
    this.redoStack.push(this.values);
    this.values = previous;
  }
  redo(): void {
    const next = this.redoStack.pop();
    if (!next) return;
    this.undoStack.push(this.values);
    this.values = next;
  }
  private save(): void {
    if (!this.persistKey) return;
    const secret = new Set(
      this.parts.filter((p) => p.type === 'password').map((p) => p.name),
    );
    try {
      localStorage.setItem(
        `${baseTag}:${this.persistKey}`,
        JSON.stringify({
          at: this.clock ? this.clock() : Date.now(),
          values: Object.fromEntries(
            Object.entries(this.values).filter(([k]) => !secret.has(k)),
          ),
        }),
      );
    } catch {
      /* storage disabled */
    }
  }
  private restore(): void {
    if (!this.persistKey) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(`${baseTag}:${this.persistKey}`) ?? 'null',
      ) as { at: number; values: WarInputGroupValues } | null;
      if (!saved) return;
      const now = this.clock ? this.clock() : Date.now();
      if (this.expires && now - saved.at > this.expires) return;
      this.data = saved.values;
    } catch {
      /* corrupt draft */
    }
  }
}
