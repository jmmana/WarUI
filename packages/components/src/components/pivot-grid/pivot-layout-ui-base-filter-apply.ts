import type { PopupState } from './pivot-layout-aliases.js';
import type { WarPivotGridFieldFilter } from './pivot-layout-options.js';
import type { WarPivotGridValueItem } from './pivot-layout.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';
import { PivotLayoutFilterBase } from './pivot-layout-ui-base-filter.js';

/** Holds the filter and value settings applying of the field list controller. */
export abstract class PivotLayoutFilterApplyBase extends PivotLayoutFilterBase {
  /** The filter described by the value, top N or date form, or undefined when invalid. */
  protected buildFormFilter(
    p: NonNullable<PivotLayoutController['popup']>,
  ): Record<string, unknown> | undefined {
    if (p.mode === 'topN') {
      const count = Number(p.count);
      if (p.count === undefined || p.count.trim() === '' || !(count >= 0))
        return undefined;
      return {
        type: 'topN',
        direction: p.direction ?? 'top',
        count: Math.floor(count),
        tiePolicy: p.ties ?? 'strict',
      };
    }
    if (p.mode === 'date') {
      const op = p.operator ?? 'between';
      const from = p.dateFrom?.trim();
      const to = p.dateTo?.trim();
      if (!from || (op === 'between' && !to)) return undefined;
      return {
        type: 'date',
        operator: op,
        from,
        ...(op === 'between' ? { to } : {}),
      };
    }
    const value = Number(p.value);
    if (p.value === undefined || p.value.trim() === '' || Number.isNaN(value))
      return undefined;
    const op = p.operator ?? 'greaterThan';
    const between = op === 'between' || op === 'notBetween';
    const valueTo = Number(p.valueTo);
    if (between && (!p.valueTo?.trim() || Number.isNaN(valueTo)))
      return undefined;
    return {
      type: 'value',
      operator: op,
      value,
      ...(between ? { valueTo } : {}),
    };
  }


  applyFilter(): void {
    const p = this.popup;
    if (!p) return;
    if (p.mode === 'value' || p.mode === 'topN' || p.mode === 'date')
      return this.applyFormFilter(p);
    if (p.mode === 'label') return this.applyLabelPopupFilter(p);
    this.applyMemberFilter(p);
  }


  protected applyFormFilter(p: PopupState): void {
    const f = this.buildFormFilter(p);
    if (!f) {
      p.error = this.t('filter.invalid');
      this.host.requestUpdate();
      return;
    }
    p.error = undefined;
    if (this.host.applyLabelFilter(p.field, f)) {
      this.popup = undefined;
      this.host.requestUpdate();
    }
    return;
  }


  protected applyLabelPopupFilter(p: PopupState): void {
    const f = {
      type: 'label',
      operator: p.operator ?? 'contains',
      value: p.value ?? '',
      ...(p.valueTo !== undefined && p.valueTo !== ''
        ? { valueTo: p.valueTo }
        : {}),
    };
    if (!f.value) return;
    if (this.host.applyLabelFilter(p.field, f)) {
      this.popup = undefined;
      this.host.requestUpdate();
    }
    return;
  }


  protected applyMemberFilter(p: PopupState): void {
    p.error = undefined;
    const all = this.host.fieldMembers(p.field);
    const matched = this.popupMembers();
    const cfg = this.host.fieldList?.filterPopup;
    if (p.query.trim() && cfg?.addToSelection === false)
      p.selected = new Set(matched.map((m) => m.key));
    const checked = all
      .filter((m) => p.selected.has(m.key))
      .map((m) => m.value);
    const unchecked = all
      .filter((m) => !p.selected.has(m.key))
      .map((m) => m.value);
    if (!checked.length && all.length) {
      p.error = this.t('filter.empty');
      this.host.requestUpdate();
      return;
    }
    const next: WarPivotGridFieldFilter | undefined = !unchecked.length
      ? undefined
      : p.type === 'include'
        ? { type: 'include', values: checked }
        : { type: 'exclude', values: unchecked };
    const previous = this.host.fieldFilters.get(p.field);
    this.commitMemberFilter(p, next, previous, checked.length);
  }


  protected commitMemberFilter(p: PopupState, next: WarPivotGridFieldFilter | undefined, previous: WarPivotGridFieldFilter | undefined, checkedCount: number): void {
    const event = new CustomEvent('war-field-filter-changing', {
      detail: { field: p.field, filter: next, previous },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    this.host.dispatchEvent(event);
    if (event.defaultPrevented) {
      this.popup = undefined;
      this.host.requestUpdate();
      return;
    }
    if (this.host.applyMemberFilter(p.field, next)) {
      this.host.dispatchEvent(
        new CustomEvent('war-field-filter-changed', {
          detail: { field: p.field, filter: next, previous },
          bubbles: true,
          composed: true,
        }),
      );
      this.popup = undefined;
      const back = this.popupReturn;
      void this.host.updateComplete.then(() => {
        back?.focus();
        this.host.announceMessage(
          this.host.a11yText('filterApplied', {
            field: this.captionOf(p.field),
            members: checkedCount,
            rows: this.host.a11yRowCount(),
          }),
        );
      });
    }
    this.host.requestUpdate();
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


  applyValueSettings(): void {
    const d = this.dialog;
    if (!d) return;
    const v = this.model.working.values.find((x) => x.id === d.id);
    this.dialog = undefined;
    if (!v) return;
    const auto = this.t('value.autoCaption', {
      summary: d.summaryType,
      field: this.captionOf(v.field),
    });
    const custom =
      d.caption && d.caption !== auto && d.caption !== this.valueCaption(v);
    const patch: Partial<WarPivotGridValueItem> = {
      summaryType: d.summaryType,
    };
    if (custom) patch.caption = d.caption;
    else if (v.caption === undefined) delete patch.caption;
    this.model.updateValue(d.id, patch, 'api');
    this.host.dispatchEvent(
      new CustomEvent('war-value-field-settings-changed', {
        detail: {
          id: d.id,
          field: v.field,
          summaryType: d.summaryType,
          caption: custom ? d.caption : undefined,
        },
        bubbles: true,
        composed: true,
      }),
    );
    this.host.requestUpdate();
  }
}
