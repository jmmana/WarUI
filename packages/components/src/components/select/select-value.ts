import { isRecord, read, same, str, type Item } from './select-model.js';
import { format, type WarSelectMessages } from './select-messages.js';
import { add, has, toList, triState, without } from './select-multi.js';

import { CREATE, type WarSelectChangeDetail } from './select-types.js';
import { SelectElement } from './select-element.js';

/** Internal layer of `war-select`. */
export abstract class SelectValue extends SelectElement {
  /** The selected value, or `null`. */
  getValue(): unknown {
    const value =
      this.value === undefined ? (this.defaultValue ?? null) : this.value;
    return this.multiple ? toList(value) : value;
  }

  protected text(
    key: keyof WarSelectMessages,
    data: string | number = '',
  ): string {
    return format(key, this.messages, this.locale, data);
  }

  protected get initial(): unknown {
    return this.multiple
      ? toList(this.defaultValue)
      : (this.defaultValue ?? null);
  }

  /** Value after clearing; locked and minimum entries cannot be dropped. */
  protected get cleared(): unknown {
    if (!this.multiple) return this.clearValue;
    const kept = this.list.filter((value) => !this.removable([value]).length);
    return add(
      kept,
      this.list,
      this.minSelected || kept.length,
      this.equal,
    ).slice(0, Math.max(kept.length, this.minSelected));
  }

  protected readonly equal = (a: unknown, b: unknown): boolean =>
    same(a, b) ||
    (Boolean(this.isValueEqual) &&
      a !== null &&
      b !== null &&
      a !== undefined &&
      this.isValueEqual!(a, b));

  /** The committed values of a multiple selection. */
  protected get list(): unknown[] {
    return toList(this.getValue());
  }

  /** What the open list shows as chosen: the draft while one is pending. */
  protected get working(): unknown[] {
    return this.draft ?? this.list;
  }

  protected chosen(value: unknown): boolean {
    return this.multiple
      ? has(this.working, value, this.equal)
      : this.isSame(value, this.getValue());
  }

  protected itemOf(value: unknown): Item | undefined {
    return (
      this.items.find((item) => this.equal(item.value, value)) ??
      this.known.find((item) => this.equal(item.value, value))
    );
  }

  protected removable(values: readonly unknown[]): unknown[] {
    return values.filter((value) => {
      const item = this.itemOf(value);
      return !item || !read(item.option, this.optionLocked, 0);
    });
  }

  /** Listed values that bulk actions may change. */
  protected scope(group?: string): unknown[] {
    return this.view
      .filter(
        (item) =>
          !item.disabled &&
          item.value !== CREATE &&
          (group === undefined || item.group === group),
      )
      .map((item) => item.value);
  }

  protected say(message: string): void {
    this.notice = message;
    this.announcement = message;
  }

  protected setList(
    next: unknown[],
    reason: WarSelectChangeDetail['reason'],
    source: WarSelectChangeDetail['source'],
  ): void {
    if (!this.isSame(next, this.list)) this.commit(next, reason, source);
  }

  /** Applies a user's multiple choice, to the draft when confirmation is on. */
  protected pick(
    next: unknown[],
    reason: WarSelectChangeDetail['reason'],
    source: 'pointer' | 'keyboard',
  ): void {
    const before = this.working;
    this.notice = '';
    if (
      this.minSelected > 0 &&
      next.length < this.minSelected &&
      next.length < before.length
    ) {
      this.say(this.text('minReached', this.minSelected));
      return;
    }
    if (this.confirmSelection && this.shown) {
      this.draft = next;
      this.announcement = this.text('summary', next.length);
    } else this.setList(next, reason, source);
    if (this.maxSelected > 0 && next.length >= this.maxSelected)
      this.say(this.text('maxReached', this.maxSelected));
  }

  protected toggleValues(
    values: unknown[],
    source: 'pointer' | 'keyboard',
  ): void {
    const current = this.working;
    if (triState(current, values, this.equal) === 'true')
      this.pick(
        without(current, this.removable(values), this.equal),
        'deselect',
        source,
      );
    else {
      const next = add(current, values, this.maxSelected, this.equal);
      if (next.length === current.length)
        this.say(this.text('maxReached', this.maxSelected));
      else this.pick(next, 'select', source);
    }
  }

  /** Shift selects from the last toggled option to this one. */
  protected chooseMany(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index]!;
    const from = this.view.findIndex((entry) =>
      this.equal(entry.value, this.anchor),
    );
    if (event?.shiftKey && from >= 0) {
      const values = this.view
        .slice(Math.min(from, index), Math.max(from, index) + 1)
        .filter((entry) => !entry.disabled && entry.value !== CREATE)
        .map((entry) => entry.value);
      this.pick(
        add(this.working, values, this.maxSelected, this.equal),
        'select',
        source,
      );
      return;
    }
    this.anchor = item.value;
    if (
      this.selectionBehavior === 'replace' &&
      source === 'pointer' &&
      !event?.ctrlKey &&
      !event?.metaKey
    )
      this.pick([item.value], 'select', source);
    else this.toggleValues([item.value], source);
  }

  protected removeTag(value: unknown, source: 'pointer' | 'keyboard'): void {
    if (this.locked || !this.removable([value]).length) return;
    const detail = { value, option: this.itemOf(value)?.option ?? null };
    if (!this.emit('before-remove', detail, { cancelable: true })) return;
    this.pick(without(this.working, [value], this.equal), 'deselect', source);
  }

  protected isSame(a: unknown, b: unknown): boolean {
    if (Array.isArray(a) && Array.isArray(b) && this.multiple)
      return a.length === b.length && a.every((v, i) => this.equal(v, b[i]));
    return this.equal(a, b);
  }

  protected get locked(): boolean {
    return this.disabled || this.formDisabled || this.readonly;
  }

  protected get selected(): Item | undefined {
    const value = this.getValue();
    const found = this.items.find((item) => this.isSame(item.value, value));
    if (found) return (this.remembered = found);
    // Remote results change with the query; the selection keeps its label.
    return this.remembered && this.isSame(this.remembered.value, value)
      ? this.remembered
      : undefined;
  }

  protected get empty(): boolean {
    if (this.multiple) return !this.list.length;
    const value = this.getValue();
    return (
      !this.selected &&
      (value === null || value === '' || same(value, this.clearValue))
    );
  }

  /** Validation message of the current state, empty when valid. */
  protected get problem(): string {
    if (this.error) return this.error;
    const value = this.getValue();
    if (this.required && this.empty) return this.text('required');
    if (this.multiple && this.list.length < this.minSelected)
      return this.text('minReached', this.minSelected);
    for (const validator of this.validators) {
      const message = validator(value, this.selected?.option ?? null);
      if (message) return message;
    }
    return '';
  }

  protected formText(value: unknown): string {
    if (this.serialize) return this.serialize(value);
    if (value === null || value === undefined) return '';
    return isRecord(value) ? JSON.stringify(value) : str(value);
  }

  protected submission(disabled: boolean): string | FormData | null {
    if (disabled) return null;
    if (!this.multiple) return this.formText(this.getValue());
    const data = new FormData();
    for (const value of this.list) data.append(this.name, this.formText(value));
    return data;
  }

  protected syncForm(): void {
    const disabled = this.disabled || this.formDisabled;
    this.internals?.setFormValue?.(this.submission(disabled));
    const message = this.problem;
    const anchor =
      this.renderRoot?.querySelector<HTMLElement>('[part=trigger]') ??
      undefined;
    if (!message) this.internals?.setValidity?.({});
    else
      this.internals?.setValidity?.(
        !this.error && this.required && this.empty
          ? { valueMissing: true }
          : { customError: true },
        message,
        anchor,
      );
  }

  protected commit(
    next: unknown,
    reason: WarSelectChangeDetail['reason'],
    source: WarSelectChangeDetail['source'],
  ): void {
    const previousValue = this.getValue();
    const find = (value: unknown) =>
      this.items.find((item) => this.isSame(item.value, value));
    const nextItem = find(next);
    const detail: WarSelectChangeDetail = {
      value: next,
      previousValue,
      option: nextItem?.option ?? null,
      previousOption: this.selected?.option ?? null,
      reason,
      source,
    };
    if (
      reason !== 'reset' &&
      !this.emit('before-change', detail, { cancelable: true })
    )
      return;
    if (this.multiple) {
      const values = toList(next);
      detail.added = without(values, toList(previousValue), this.equal);
      detail.removed = without(toList(previousValue), values, this.equal);
    }
    this.value = next;
    this.announcement = this.multiple
      ? this.text('summary', toList(next).length)
      : nextItem
        ? this.text('selected', nextItem.label)
        : this.text('cleared');
    if (source !== 'programmatic' && this.validateOn === 'change')
      this.reveal = true;
    this.emit('change', detail);
  }

  protected userClear(source: 'pointer' | 'keyboard'): void {
    if (this.locked || this.empty) return;
    this.setValueFrom(this.cleared, source);
    this.focusTrigger();
  }

  protected setValueFrom(next: unknown, source: 'pointer' | 'keyboard'): void {
    if (!this.isSame(next, this.getValue())) this.commit(next, 'clear', source);
  }

  protected focusTrigger(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=trigger]')?.focus();
  }
}
