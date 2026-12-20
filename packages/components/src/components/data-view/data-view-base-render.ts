import { localGroupsTemplate, separatorResult, rowTemplate, itemClasses, selectItem, toggleSelection, setSelection, removeWithFocus } from './data-view-row-rendering.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewItem,
  WarDataViewKey,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import { error } from './data-view-sort-data-state.js';
import { dev } from './data-view-constants.js';
import { rowBody } from './data-view-row-rendering.js';
import { render } from './data-view-render-setters.js';
import type { WarDataView } from './war-data-view.js';
import { DataViewPagingGroupsBase } from './data-view-base-paging-groups.js';

/** Holds the group template, row template, item classes, selection and render handling of the data view. */
export class DataViewRenderBase extends DataViewPagingGroupsBase {
  protected static readonly reservedStyles =
    /^(position|inset|inset-.*|top|left|right|bottom|transform|translate|width|height|z-index)$/;

  protected localGroupsTemplate(): WarDataViewTemplateResult {
    return localGroupsTemplate(getDataViewHost(this));
  }

  /** Renders the separator between two consecutive items, or nothing. */
  protected separatorResult(
    prev: WarDataViewItem | undefined,
    next: WarDataViewItem,
    index: number,
  ): unknown {
    return separatorResult(getDataViewHost(this), prev, next, index);
  }

  /** @internal */ rowTemplate(
    key: WarDataViewKey,
    item: WarDataViewItem,
    index: number,
    prev?: WarDataViewItem,
  ): WarDataViewTemplateResult {
    return rowTemplate(getDataViewHost(this), key, item, index, prev);
  }

  protected itemClasses(
    item: WarDataViewItem,
    key: WarDataViewKey,
    index: number,
  ): string | undefined {
    return itemClasses(getDataViewHost(this), item, key, index);
  }

  protected itemStyles(
    item: WarDataViewItem,
    key: WarDataViewKey,
    index: number,
  ): Record<string, string> {
    const out: Record<string, string> = {};
    if (!this.itemStyle) return out;
    try {
      const result = this.itemStyle(item, {
        selected: this.selectedKeys.includes(key),
        focused: this.focusedKey === key,
        index,
      });
      if (result && typeof result === 'object')
        for (const [name, value] of Object.entries(result)) {
          if (
            (typeof value !== 'string' && typeof value !== 'number') ||
            DataViewRenderBase.reservedStyles.test(name.toLowerCase())
          )
            continue;
          out[name] = String(value);
        }
    } catch (error) {
      if (dev()) console.warn('WarDataView itemStyle threw', error);
    }
    return out;
  }

  /** Selects one item, honouring selectionMode. */
  selectItem(key: WarDataViewKey): void {
    selectItem(getDataViewHost(this), key);
  }

  /** Toggles the selection of one item, honouring selectionMode. */
  toggleSelection(key: WarDataViewKey): void {
    toggleSelection(getDataViewHost(this), key);
  }

  protected setSelection(keys: WarDataViewKey[]): void {
    setSelection(getDataViewHost(this), keys);
  }

  /** Removes an item and moves focus to the next, previous or empty state. */
  removeWithFocus(key: WarDataViewKey): void {
    removeWithFocus(getDataViewHost(this), key);
  }

  protected rowBody(
    key: WarDataViewKey,
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateResult {
    return rowBody(getDataViewHost(this), key, item, index);
  }

  protected override render(): WarDataViewTemplateResult {
    return render(getDataViewHost(this));
  }
}
