import { type Item, same, read } from './select-model.js';
import { CREATE } from './select-types.js';
import { toList, add, has } from './select-multi.js';
import { type WarSelectMessages, format } from './select-messages.js';
import { SelectElement } from './select-element.js';


/** Selected values, option lookup and value coercion of the select. */
export abstract class SelectValueSelection extends SelectElement {
  protected asyncKey: string | undefined;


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


  /** Window shown before any interaction. */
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


  protected chosenCache?: { list: unknown[]; size: number; set: Set<unknown> };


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


  protected itemIndex?: { items: readonly Item[]; map: Map<unknown, Item> };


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


  protected isSame(a: unknown, b: unknown): boolean {
    if (Array.isArray(a) && Array.isArray(b) && this.multiple)
      return a.length === b.length && a.every((v, i) => this.equal(v, b[i]));
    return this.equal(a, b);
  }


  /** Whether the value cannot be changed: disabled or read-only. */
  protected get locked(): boolean {
    return this.disabled || this.formDisabled || this.readonly;
  }
}
