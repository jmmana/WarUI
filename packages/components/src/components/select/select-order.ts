import { type WarSelectAccessor, str } from './select-model.js';
import { CREATE } from './select-types.js';
import { without, has } from './select-multi.js';
import { SelectOrderArrange } from './select-order-arrange.js';


export type WarSelectComparator = (a: unknown, b: unknown) => number;


/** One entry of the sort switcher. */
export interface WarSelectSortChoice {
  id: string;
  label: string;
  sort?: 'none' | 'asc' | 'desc';
  sortBy?: WarSelectAccessor;
  comparator?: WarSelectComparator;
}


/** Where recent choices are kept. Nothing leaves the device. */
export interface WarSelectRecentStorage {
  get(): readonly unknown[] | undefined;
  set(values: readonly unknown[]): void;
}


export type WarSelectSection = 'selected' | 'pinned' | 'recent' | 'main';

/** Sorting, sections, pinning, recent choices and result ranking. */
export abstract class SelectOrder extends SelectOrderArrange {

  /** One get/set/remove view of whatever storage is configured; memory when none is usable. */
  protected get storage(): WarSelectRecentStorage | undefined {
    const storage = this.recentStorage;
    if (typeof storage === 'object') return storage;
    if (storage !== 'local') return undefined;
    const key = this.recentStorageKey;
    return {
      get: () => {
        try {
          const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
          return Array.isArray(saved) ? (saved as unknown[]) : [];
        } catch {
          return [];
        }
      },
      set: (values) => {
        try {
          localStorage.setItem(key, JSON.stringify(values));
        } catch {
          // Storage can be full or blocked; the history stays in memory.
        }
      },
    };
  }


  private setRecent(values: unknown[]): void {
    this.recentValues = values;
    this.storage?.set(values);
    this.emit('recent-change', { values });
  }


  protected override remember(values: readonly unknown[]): void {
    if (!this.showRecent) return;
    const fresh = values.filter(
      (value) => value !== null && value !== undefined && value !== CREATE,
    );
    if (!fresh.length) return;
    this.setRecent(
      [...fresh, ...without([...this.recentValues], fresh, this.equal)].slice(
        0,
        this.recentLimit,
      ),
    );
  }


  /** Forgets one recent choice. */
  removeRecent(value: unknown): void {
    this.setRecent(without([...this.recentValues], [value], this.equal));
  }


  /** Forgets every recent choice. */
  clearRecent(): void {
    this.setRecent([]);
  }


  /** Pins or unpins an option; `maxPinned` limits the set. */
  togglePin(value: unknown): boolean {
    const pinned = [...this.pinnedValues];
    const had = has(pinned, value, this.equal);
    if (!had && this.maxPinned && pinned.length >= this.maxPinned) {
      this.say(this.text('pinLimit', this.maxPinned));
      return false;
    }
    this.pinnedValues = had
      ? without(pinned, [value], this.equal)
      : [...pinned, value];
    this.emit('pin-change', { values: this.pinnedValues });
    return true;
  }


  /** Chooses an entry of the sort menu. */
  setActiveSort(id: string): void {
    if (id === this.activeSort) return;
    this.activeSort = id;
    this.emit('sort-change', { id });
    if (this.sortMode === 'server') this.reload();
  }


  /** Sorts again after option objects were changed in place. */
  refreshSort(): void {
    this.cache = undefined;
    this.requestUpdate();
  }


  protected override arrangeValues(values: unknown[]): unknown[] {
    const order = this.tagOrder;
    if (order === 'selection') return values;
    const at = (value: unknown) =>
      this.items.findIndex((item) => this.equal(item.value, value));
    const option = (value: unknown) => this.itemOf(value)?.option ?? value;
    const label = (value: unknown) => this.itemOf(value)?.label ?? str(value);
    return [...values].sort((a, b) =>
      typeof order === 'function'
        ? order(option(a), option(b))
        : order === 'label'
          ? label(a).localeCompare(label(b), this.locale)
          : at(a) - at(b),
    );
  }


  /** Moves a chosen value to another position. */
  reorderValues(from: number, to: number): boolean {
    const values = this.arrangeValues(this.list);
    const target = Math.max(0, Math.min(values.length - 1, to));
    if (!this.multiple || this.locked || from === target) return false;
    const [value] = values.splice(from, 1);
    if (value === undefined) return false;
    values.splice(target, 0, value);
    // A manual order replaces any automatic one.
    this.tagOrder = 'selection';
    this.setList(values, 'reorder', 'programmatic');
    this.say(this.text('moved', this.itemOf(value)?.label ?? str(value)));
    this.emit('reorder', { value, from, to: target });
    return true;
  }


  /** The listed options in the order shown. */
  getOrderedOptions(): unknown[] {
    this.computeView();
    return this.view
      .filter((item) => item.value !== CREATE)
      .map((item) => item.option);
  }


  /** The headings of the list with their values. */
  getSections(): { label: string; values: unknown[] }[] {
    this.computeView();
    return [...new Set(this.view.map((item) => item.group))].map((label) => ({
      label,
      values: this.view
        .filter((item) => item.group === label)
        .map((item) => item.value),
    }));
  }
}

