import type { WarDropdownItem, WarDropdownState } from './dropdown-types.js';
import { rankItem, findItem, valueOf } from './dropdown-model.js';
import { getDropdownHost } from './dropdown-host.js';
import { WarPopover } from '../popover/war-popover.js';

/** Private state, visible items, checked state and labels of the dropdown. */
export abstract class DropdownBaseItems extends WarPopover {
  private readonly internals = this.attachInternals?.();

  private recentIds: string[] = [];

  private lastAction = '';

  private typed = '';

  private typeTimer?: ReturnType<typeof setTimeout>;

  private subTimer?: ReturnType<typeof setTimeout>;


  private get mac(): boolean {
    return /Mac|iPhone|iPad/.test(navigator.platform);
  }


  protected get source(): readonly WarDropdownItem[] {
    const host = getDropdownHost(this);
    // Malformed entries are skipped rather than allowed to break rendering.
    return (host.loaded_ ?? host.items ?? []).filter((item) => !!item?.id);
  }


  /** Items of the current level after search, ordering and recents. */
  visibleItems(
    items: readonly WarDropdownItem[] = this.levelItems(),
  ): WarDropdownItem[] {
    const host = getDropdownHost(this);
    const locale = this.format.locale;
    const query = host.query;
    let list = [...items];
    if (query && !host.loadItems) {
      list = list
        .map((item) => ({
          item,
          rank: host.filterFn
            ? host.filterFn(item, query)
            : rankItem(item, query, locale, host.ignoreAccents),
        }))
        .filter(({ rank }) => rank >= 0)
        .sort((a, b) => a.rank - b.rank)
        .map(({ item }) => item);
    } else if (host.comparer) list.sort(host.comparer);
    else if (host.sortItems) {
      const collator = new Intl.Collator(locale);
      list.sort((a, b) => collator.compare(a.label, b.label));
    }
    if (!query) {
      const first = (ids: readonly string[], group: string) => {
        const found = ids
          .map((id) => list.find((item) => item.id === id))
          .filter((item): item is WarDropdownItem => !!item);
        list = [
          ...found.map((item) => ({ ...item, group })),
          ...list.filter((item) => !found.some((f) => f.id === item.id)),
        ];
      };
      if (host.recent && this.recentIds.length) first(this.recentIds, 'Recent');
      if (host.favorites?.length) first(host.favorites, 'Favorites');
      list.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
    }
    return list;
  }


  private levelItems(): readonly WarDropdownItem[] {
    const host = getDropdownHost(this);
    if (host.layout !== 'drilldown' || !host.path.length) return this.source;
    return findItem(this.source, host.path.at(-1)!)?.children ?? [];
  }


  override getState(): WarDropdownState {
    const host = getDropdownHost(this);
    return {
      ...super.getState(),
      active: host.active,
      values: host.multiple ? [...host.values] : this.value ? [this.value] : [],
      query: host.query,
      visible: this.visibleItems().length,
    };
  }


  private isChecked(item: WarDropdownItem): boolean {
    const host = getDropdownHost(this);
    if (
      item.type === 'checkbox' ||
      item.type === 'switch' ||
      item.type === 'radio'
    )
      return !!item.checked;
    return host.multiple
      ? host.values.includes(valueOf(item))
      : host.selectable && this.value === valueOf(item);
  }


  private parentsOf(
    id: string,
    items: readonly WarDropdownItem[] = this.source,
    trail: string[] = [],
  ): string[] {
    for (const item of items) {
      if (item.id === id) return trail;
      if (item.children) {
        const found = this.parentsOf(id, item.children, [...trail, item.id]);
        if (found.length) return found;
      }
    }
    return [];
  }


  private label_(): string {
    const host = getDropdownHost(this);
    return this.label || this.heading || host.placeholder || 'Menu';
  }


  /** Text of the current selection. */
  get selectedLabel(): string {
    const host = getDropdownHost(this);
    const chosen = (
      host.multiple ? host.values : this.value ? [this.value] : []
    ).map((value) => {
      const item = this.source.find((i) => valueOf(i) === value);
      const label = item?.label ?? value;
      return host.formatValue ? host.formatValue(value) : label;
    });
    return chosen.length > 2
      ? `${chosen.slice(0, 2).join(', ')} +${this.format.number(chosen.length - 2)}`
      : chosen.join(', ');
  }
}
