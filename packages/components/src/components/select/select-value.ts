import { AsyncValidation } from './select-async-validate.js';
import { isRecord, read, same, str, type Item } from './select-model.js';
import { format, type WarSelectMessages } from './select-messages.js';
import { add, has, toList, triState, without } from './select-multi.js';

import { CREATE, type WarSelectChangeDetail } from './select-types.js';
import { SelectElement } from './select-element.js';

/** Internal layer of `war-select`. */
export abstract class SelectValue extends SelectElement {
  protected asyncCheck = new AsyncValidation(() => {
    this.syncForm();
    this.requestUpdate();
  });
  private asyncKey: string | undefined;

  /** The bulk action behind the change being made. */
  protected actionName: 'option' | 'selectAll' | 'clearAll' | 'apply' =
    'option';

  /** Rows that are not the create row or a command. */
  protected isOption(item: Item): boolean {
    return item.value !== CREATE && !item.action;
  }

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

  protected readonly equal = Object.assign(
    (a: unknown, b: unknown): boolean =>
      same(a, b) ||
      this.coerced(a, b) ||
      (Boolean(this.isValueEqual) &&
        a !== null &&
        b !== null &&
        a !== undefined &&
        this.isValueEqual!(a, b)),
    { exact: () => !this.isValueEqual && !this.coercing },
  );

  /** Hook: matching of values of different types. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected coerced(_a: unknown, _b: unknown): boolean {
    return false;
  }

  protected get coercing(): boolean {
    return false;
  }

  /** The committed values of a multiple selection. */
  protected get list(): unknown[] {
    return toList(this.getValue());
  }

  /** What the open list shows as chosen: the draft while one is pending. */
  protected get working(): unknown[] {
    return this.draft ?? this.list;
  }

  private chosenCache?: { list: unknown[]; size: number; set: Set<unknown> };

  protected chosen(value: unknown): boolean {
    if (!this.multiple) return this.isSame(value, this.getValue());
    const list = this.working;
    if (!this.equal.exact() || list.length < 32)
      return has(list, value, this.equal);
    // Long selections: one Set lookup per option instead of a list scan.
    let cache = this.chosenCache;
    if (!cache || cache.list !== list || cache.size !== list.length)
      cache = this.chosenCache = {
        list,
        size: list.length,
        set: new Set(list),
      };
    return cache.set.has(value);
  }

  private itemIndex?: { items: readonly Item[]; map: Map<unknown, Item> };

  protected itemOf(value: unknown): Item | undefined {
    const items = this.items;
    if (items.length >= 64 && this.equal.exact()) {
      // Big lists: look the value up in a map instead of scanning every item.
      let index = this.itemIndex;
      if (!index || index.items !== items) {
        const map = new Map<unknown, Item>();
        for (const item of items)
          if (!map.has(item.value)) map.set(item.value, item);
        index = this.itemIndex = { items, map };
      }
      const found = index.map.get(value);
      if (found) return found;
      return this.known.find((item) => this.equal(item.value, value));
    }
    return (
      items.find((item) => this.equal(item.value, value)) ??
      this.known.find((item) => this.equal(item.value, value))
    );
  }

  /** Hook: rules that change or refuse a multiple choice. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected constrain(next: unknown[], _before: unknown[]): unknown[] | null {
    return next;
  }

  /** Hook: order of the values of a multiple selection. */
  protected arrangeValues(values: unknown[]): unknown[] {
    return values;
  }

  protected removed(value: unknown, method: 'chip' | 'backspace' | 'api') {
    const option = this.itemOf(value)?.option ?? null;
    if (!has(this.list, value, this.equal))
      this.emit('remove', { value, option, method });
  }

  /** Hook: keeps a history of the user's choices. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected remember(_values: readonly unknown[]): void {}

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
          this.isOption(item) &&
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
    const allowed = this.constrain(next, before);
    if (!allowed) return;
    next = this.arrangeValues(allowed);
    const gone = without(before, next, this.equal);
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
    this.remember(without(next, before, this.equal));
    if (reason === 'deselect' && !this.confirmSelection)
      for (const value of gone)
        this.removed(value, source === 'pointer' ? 'chip' : 'backspace');
    if (this.cap > 0 && next.length >= this.cap)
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
      const next = add(current, values, this.cap, this.equal);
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
        .filter((entry) => !entry.disabled && this.isOption(entry))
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
    this.guard('before-remove', detail, () =>
      this.pick(without(this.working, [value], this.equal), 'deselect', source),
    );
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
    const context = this.fieldContext();
    for (const validator of this.validators) {
      const message = validator(value, this.selected?.option ?? null, context);
      if (message) return message;
    }
    if (this.asyncCheck.message) return this.asyncCheck.message;
    if (this.asyncCheck.pending && this.asyncBlocks)
      return this.text('validating');
    const check = this.schema?.['~standard'].validate(value);
    if (check && !(check instanceof Promise) && check.issues?.length)
      return check.issues[0]!.message;
    return '';
  }

  /** Values of the other fields of the form, for cross-field rules. */
  protected fieldContext(): { values: Record<string, unknown> } {
    const values: Record<string, unknown> = {};
    const form = this.internals?.form ?? this.closest('form');
    if (form)
      for (const [key, value] of new FormData(form).entries())
        if (key !== this.name) values[key] = value;
    return { values };
  }

  /** Focuses the select when it is the first invalid field; returns whether it was invalid. */
  focusIfInvalid(): boolean {
    if (!this.problem) return false;
    this.renderRoot?.querySelector<HTMLElement>('[part=trigger]')?.focus();
    return true;
  }

  /** What a page-level error summary needs to link to this field. */
  errorSummaryItem(): {
    id: string;
    name: string;
    label: string;
    message: string;
  } | null {
    const message = this.problem;
    if (!message) return null;
    return { id: this.uid, name: this.name, label: this.label, message };
  }

  /** The versioned controlled-field contract: value, name, error and handlers. */
  getFieldContract() {
    return {
      version: 1,
      name: this.name,
      value: this.getValue(),
      error: this.problem,
      onChange: (value: unknown) =>
        (this as unknown as { setValue(v: unknown): void }).setValue(value),
      onBlur: () => this.dispatchEvent(new FocusEvent('blur')),
    };
  }

  /** Reads a selection from a query string or form data, using the element's `name`. */
  static valueFrom(
    source: URLSearchParams | FormData,
    name: string,
    multiple = false,
  ): string | string[] | null {
    const all = source.getAll(name).map(String);
    if (multiple) return all;
    return all[0] ?? null;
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

  protected validityFlags(): ValidityStateFlags {
    return !this.error && this.required && this.empty
      ? { valueMissing: true }
      : { customError: true };
  }

  /** Most values a user can pick; 0 means no limit. */
  protected get cap(): number {
    return this.maxSelected;
  }

  protected get asyncBlocks(): boolean {
    return this.asyncPolicy === 'block';
  }

  /** Whether an async validator is running. */
  get asyncPending(): boolean {
    return this.asyncCheck.pending;
  }

  private runAsyncValidators(): void {
    if (!this.asyncValidators.length) return;
    let key: string;
    try {
      key = JSON.stringify(this.getValue()) ?? '';
    } catch {
      key = String(this.getValue());
    }
    if (key === this.asyncKey) return;
    this.asyncKey = key;
    this.asyncCheck.message = '';
    this.asyncCheck.schedule(
      this.getValue(),
      this.asyncValidators,
      this.asyncDebounce,
    );
  }

  protected syncForm(): void {
    this.runAsyncValidators();
    const disabled = this.disabled || this.formDisabled;
    this.internals?.setFormValue?.(this.submission(disabled));
    const message = this.problem;
    const anchor =
      this.renderRoot?.querySelector<HTMLElement>('[part=trigger]') ??
      undefined;
    if (!message) this.internals?.setValidity?.({});
    else this.internals?.setValidity?.(this.validityFlags(), message, anchor);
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
      action: this.actionName,
    };
    const proceed = () => this.finishCommit(detail, nextItem);
    if (reason === 'reset') return proceed();
    this.guard('before-change', detail, proceed);
  }

  /**
   * Emits a cancelable event. Listeners may call `detail.waitUntil(promise)`;
   * resolving to `false`, rejecting or timing out refuses the action.
   */
  protected guard(name: string, detail: object, proceed: () => void): void {
    const waits: PromiseLike<unknown>[] = [];
    Object.defineProperty(detail, 'waitUntil', {
      value: (promise: PromiseLike<unknown>) => waits.push(promise),
      configurable: true,
    });
    if (!this.emit(name, detail, { cancelable: true })) return;
    if (!waits.length) return proceed();
    this.vetoPending = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<boolean>((resolve) => {
      if (this.pendingTimeout > 0)
        timer = setTimeout(() => resolve(false), this.pendingTimeout);
    });
    const done = (allowed: boolean) => {
      clearTimeout(timer);
      this.vetoPending = false;
      if (allowed) proceed();
    };
    void Promise.race([
      Promise.all(waits).then((results) => !results.includes(false)),
      ...(this.pendingTimeout > 0 ? [limit] : []),
    ]).then(done, () => done(false));
  }

  private finishCommit(
    detail: WarSelectChangeDetail,
    nextItem: Item | undefined,
  ): void {
    const { value: next, previousValue, source } = detail;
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
    if (!this.multiple && source !== 'programmatic' && nextItem)
      this.remember([next]);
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
