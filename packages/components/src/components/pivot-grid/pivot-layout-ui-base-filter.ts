import type { WarPivotGridFieldFilter } from './pivot-layout-options.js';
import { PivotLayoutKeyboardBase } from './pivot-layout-ui-base-keyboard.js';

/** Holds the filter popup opening, keys and members of the field list controller. */
export abstract class PivotLayoutFilterBase extends PivotLayoutKeyboardBase {
  // ---------------------------------------------------------- filter popup

  protected popupReturn: HTMLElement | undefined;


  /** Escape closes without applying and returns focus; Ctrl+A selects every member. */
  protected onPopupKey(e: KeyboardEvent): void {
    const p = this.popup;
    if (!p) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.popup = undefined;
      this.host.requestUpdate();
      const back = this.popupReturn;
      void this.host.updateComplete.then(() => back?.focus());
      return;
    }
    if (
      (e.key === 'a' || e.key === 'A') &&
      (e.ctrlKey || e.metaKey) &&
      (e.target as HTMLElement).getAttribute?.('type') !== 'search'
    ) {
      e.preventDefault();
      for (const m of this.popupMembers()) p.selected.add(m.key);
      this.host.requestUpdate();
      return;
    }
    if (e.key === 'Tab') {
      const items = [
        ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
          '.popup input, .popup select, .popup button',
        ) ?? []),
      ].filter((x) => !x.hasAttribute('disabled'));
      const first = items[0];
      const last = items[items.length - 1];
      let at: Element | null | undefined;
      try {
        at = this.host.shadowRoot?.activeElement;
      } catch {
        at = undefined;
      }
      if (e.shiftKey && at === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  }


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
}
