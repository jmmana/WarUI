import type { WarDropdownItem } from './dropdown-types.js';
import { findItem, valueOf } from './dropdown-model.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseForm } from './dropdown-base-form.js';
import type * as Remote from './features/remote.js';

/** Item activation, warnings and refresh of the dropdown.
 *
 * @fires {CustomEvent<WarDropdownSelectDetail>} war-select - An item was activated.
 * @fires {CustomEvent<{value: string, values: string[]}>} war-change - The selection changed.
 * @fires {CustomEvent<{value: string, values: string[]}>} war-before-change - Cancel it to keep the old selection.
 * @fires {CustomEvent<{id: string}>} war-highlight - The active item changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-search - The search text changed.
 * @fires {CustomEvent<{label: string}>} war-create - A new item was requested.
 * @fires {CustomEvent<{ids: string[]}>} war-reorder - Items were reordered.
 * @fires {CustomEvent<{href: string}>} war-navigate - A link item was activated; cancel it to route yourself.
 */
export abstract class DropdownBaseActivation extends DropdownBaseForm {
  protected warn(text: string): void {
    const host = getDropdownHost(this);
    host.note = text;
    this.fire('announce', { message: text });
  }


  /** Activates an item as if the user chose it. */
  async activateItem(item: WarDropdownItem | string): Promise<void> {
    const host = getDropdownHost(this);
    const found = typeof item === 'string' ? findItem(host.source, item) : item;
    if (!found || found.disabled) {
      if (found?.disabledReason) this.warn(found.disabledReason);
      return;
    }
    if (found.children) {
      host.openSubmenu(found.id, true);
      return;
    }
    const value = valueOf(found);
    host.note = '';
    if (!this.applyItemState(found)) {
      if (host.multiple) {
        if (!(await this.toggleMultiple(value))) return;
      } else if (host.selectable) {
        if (!(await host.commit(value, []))) return;
      }
    }
    this.updateRecentItems(found);
    this.emitSelect(found, value);
    this.requestUpdate();
    if (!this.canStayOpen(found)) void this.hide('select');
  }

  /** Flips a checkbox, switch or radio item; false for any other kind of item. */
  private applyItemState(found: WarDropdownItem): boolean {
    if (found.type === 'checkbox' || found.type === 'switch')
      found.checked = !found.checked;
    else if (found.type === 'radio') this.applyRadioChoice(found);
    else return false;
    return true;
  }

  /** Checks one radio item and clears the others of its group. */
  private applyRadioChoice(found: WarDropdownItem): void {
    const host = getDropdownHost(this);
    const clear = (items: readonly WarDropdownItem[]) => {
      for (const other of items) {
        if (other.radioGroup === found.radioGroup && other.type === 'radio')
          other.checked = other.id === found.id;
        if (other.children) clear(other.children);
      }
    };
    clear(host.source);
    found.checked = true;
  }

  /** Adds or removes a value of a multiple selection within its limits. */
  private async toggleMultiple(value: string): Promise<boolean> {
    const host = getDropdownHost(this);
    const has = host.values.includes(value);
    if (!has && host.maxSelected && host.values.length >= host.maxSelected) {
      this.warn(host.limitMessage || `Choose at most ${host.maxSelected}`);
      return false;
    }
    if (has && host.values.length <= host.minSelected) {
      this.warn(host.limitMessage || `Keep at least ${host.minSelected}`);
      return false;
    }
    const next = has
      ? host.values.filter((v) => v !== value)
      : [...host.values, value];
    return await host.commit('', next);
  }

  /** Remembers the last action and the recent items after an activation. */
  private updateRecentItems(found: WarDropdownItem): void {
    const host = getDropdownHost(this);
    if (host.rememberLast) host.lastAction = found.id;
    if (!host.recent) return;
    host.recentIds = [
      found.id,
      ...host.recentIds.filter((id) => id !== found.id),
    ].slice(0, host.maxRecent);
    host.save();
  }

  /** Dispatches `war-select` for the activated item. */
  private emitSelect(found: WarDropdownItem, value: string): void {
    const host = getDropdownHost(this);
    this.fire('select', {
      id: found.id,
      value,
      item: found,
      path: [...host.path, found.id],
      ...(found.type === 'checkbox' ||
      found.type === 'switch' ||
      found.type === 'radio'
        ? { checked: !!found.checked }
        : {}),
    });
  }

  /** True when the panel stays open after activating the item. */
  private canStayOpen(found: WarDropdownItem): boolean {
    const host = getDropdownHost(this);
    return (
      found.keepOpen ??
      (host.multiple ||
        found.type === 'checkbox' ||
        found.type === 'switch' ||
        !host.closeOnSelect)
    );
  }


  /** Loads asynchronous items again, keeping the active item. */
  override async refresh(): Promise<void> {
    const host = getDropdownHost(this);
    if (!host.loadItems) return super.refresh();
    await this.updateComplete;
    await this.feature<typeof Remote>('remote')?.refresh(this);
  }


  override retry(): Promise<void> {
    this.error = '';
    return this.refresh();
  }
}
