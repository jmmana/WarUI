import type { WarPivotGridFieldFilter } from './pivot-layout-options.js';
import { PivotLayoutKeyboardBase } from './pivot-layout-ui-base-keyboard.js';

/** Holds the filter popup opening, keys and members of the field list controller. */
export abstract class PivotLayoutFilterBase extends PivotLayoutKeyboardBase {
  // ---------------------------------------------------------- filter popup

  popupReturn: HTMLElement | undefined;


  openFilter(field: string): void {
    const existing = this.host.fieldFilters.get(field);
    const members = this.host.fieldMembers(field);
    const key = (v: unknown) =>
      members.find((m) => m.value === v || String(m.value) === String(v))?.key;
    const selected = new Set(members.map((m) => m.key));
    if (existing)
      for (const v of existing.values) {
        const k = key(v);
        if (k === undefined) continue;
        if (existing.type === 'exclude') selected.delete(k);
      }
    if (existing?.type === 'include') {
      selected.clear();
      for (const v of existing.values) {
        const k = key(v);
        if (k !== undefined) selected.add(k);
      }
    }
    let active: Element | null | undefined;
    try {
      active = this.host.shadowRoot?.activeElement;
    } catch {
      active = undefined;
    }
    this.popupReturn = active instanceof HTMLElement ? active : undefined;
    void this.host.updateComplete.then(() => {
      void this.host.updateComplete.then(() =>
        this.host.shadowRoot
          ?.querySelector<HTMLElement>(
            '.popup .popup-search, .popup input, .popup select',
          )
          ?.focus(),
      );
    });
    this.popup = {
      field,
      type: existing?.type ?? 'include',
      selected,
      query: '',
      scroll: 0,
    };
    this.host.requestUpdate();
  }


  popupMembers(): { key: string; label: string; value: unknown }[] {
    const p = this.popup;
    if (!p) return [];
    const q = p.query.trim().toLowerCase();
    const all = this.host.fieldMembers(p.field);
    const starts =
      this.host.fieldList?.filterPopup?.searchMode === 'startsWith';
    return q
      ? all.filter((m) =>
          starts
            ? m.label.toLowerCase().startsWith(q)
            : m.label.toLowerCase().includes(q),
        )
      : all;
  }


  setFilter(
    field: string,
    filter: WarPivotGridFieldFilter | undefined,
    previous?: WarPivotGridFieldFilter,
  ): void {
    if (filter) this.host.fieldFilters.set(field, filter);
    else this.host.fieldFilters.delete(field);
    this.host.refilter();
    this.host.dispatchEvent(
      new CustomEvent('war-field-filter-changed', {
        detail: { field, filter, previous },
        bubbles: true,
        composed: true,
      }),
    );
  }


  clearFieldFilter(field: string): void {
    this.setFilter(field, undefined, this.host.fieldFilters.get(field));
    this.host.announceMessage(
      this.host.a11yText('filterCleared', { field: this.captionOf(field) }),
    );
  }


  // -------------------------------------------------------- value settings

  openValueSettings(id: string): void {
    const v = this.model.working.values.find((x) => x.id === id);
    if (!v) return;
    this.dialog = {
      id,
      summaryType: v.summaryType ?? 'sum',
      caption: v.caption ?? '',
    };
    this.host.requestUpdate();
  }
}
