import { getRowTemplate, setItem, toggleSelection, removeWithFocus } from './data-view-row-rendering.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewItem,
  WarDataViewKey,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { dev } from './data-view-constants.js';
import { render } from './data-view-render-setters.js';
import { DataViewPagingGroupsBase } from './data-view-base-paging-groups.js';

/** Holds the group template, row template, item classes, selection and render handling of the data view. */
export class DataViewRenderBase extends DataViewPagingGroupsBase {
  protected static readonly reservedStyles =
    /^(position|inset|inset-.*|top|left|right|bottom|transform|translate|width|height|z-index)$/;

  /** @internal */ rowTemplate(
    key: WarDataViewKey,
    item: WarDataViewItem,
    index: number,
    prev?: WarDataViewItem,
  ): WarDataViewTemplateResult {
    return getRowTemplate(getDataViewHost(this), key, item, index, prev);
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
    setItem(getDataViewHost(this), key);
  }

  /** Toggles the selection of one item, honouring selectionMode. */
  toggleSelection(key: WarDataViewKey): void {
    toggleSelection(getDataViewHost(this), key);
  }

  /** Removes an item and moves focus to the next, previous or empty state. */
  removeWithFocus(key: WarDataViewKey): void {
    removeWithFocus(getDataViewHost(this), key);
  }

  protected override render(): WarDataViewTemplateResult {
    return render(getDataViewHost(this));
  }
}
