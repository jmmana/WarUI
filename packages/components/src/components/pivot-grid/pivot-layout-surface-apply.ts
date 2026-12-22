import type { WarPivotGridValueItem } from './pivot-layout.js';
import type { PopupState } from './pivot-layout-aliases.js';
import type { WarPivotGridFieldFilter } from './pivot-layout-options.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';

/** The filter described by the value, top N or date form, or undefined when invalid. */
export function createFormFilter(ctl: PivotLayoutController, p: NonNullable<PivotLayoutController['popup']>): Record<string, unknown> | undefined {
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

/** Applies the filter of the field list. */
export function applyFilter(ctl: PivotLayoutController): void {
  const p = ctl.popup;
  if (!p) return;
  if (p.mode === 'value' || p.mode === 'topN' || p.mode === 'date')
    return applyFormFilter(ctl, p);
  if (p.mode === 'label') return applyLabelPopupFilter(ctl, p);
  applyMemberFilter(ctl, p);
}

/** Applies the form filter of the field list. */
export function applyFormFilter(ctl: PivotLayoutController, p: PopupState): void {
  const f = createFormFilter(ctl, p);
  if (!f) {
    p.error = ctl.t('filter.invalid');
    ctl.host.requestUpdate();
    return;
  }
  p.error = undefined;
  if (ctl.host.applyLabelFilter(p.field, f)) {
    ctl.popup = undefined;
    ctl.host.requestUpdate();
  }
  return;
}

/** Applies the label popup filter of the field list. */
export function applyLabelPopupFilter(ctl: PivotLayoutController, p: PopupState): void {
  const f = {
    type: 'label',
    operator: p.operator ?? 'contains',
    value: p.value ?? '',
    ...(p.valueTo !== undefined && p.valueTo !== ''
      ? { valueTo: p.valueTo }
      : {}),
  };
  if (!f.value) return;
  if (ctl.host.applyLabelFilter(p.field, f)) {
    ctl.popup = undefined;
    ctl.host.requestUpdate();
  }
  return;
}

/** Applies the member filter of the field list. */
export function applyMemberFilter(ctl: PivotLayoutController, p: PopupState): void {
  p.error = undefined;
  const all = ctl.host.fieldMembers(p.field);
  const matched = ctl.popupMembers();
  const cfg = ctl.host.fieldList?.filterPopup;
  if (p.query.trim() && cfg?.addToSelection === false)
    p.selected = new Set(matched.map((m) => m.key));
  const checked = all
    .filter((m) => p.selected.has(m.key))
    .map((m) => m.value);
  const unchecked = all
    .filter((m) => !p.selected.has(m.key))
    .map((m) => m.value);
  if (!checked.length && all.length) {
    p.error = ctl.t('filter.empty');
    ctl.host.requestUpdate();
    return;
  }
  const next: WarPivotGridFieldFilter | undefined = !unchecked.length
    ? undefined
    : p.type === 'include'
      ? { type: 'include', values: checked }
      : { type: 'exclude', values: unchecked };
  const previous = ctl.host.fieldFilters.get(p.field);
  handleMemberCommit(ctl, p, next, previous, checked.length);
}

/** Commits the member filter of the field list. */
export function handleMemberCommit(ctl: PivotLayoutController, p: PopupState, next: WarPivotGridFieldFilter | undefined, previous: WarPivotGridFieldFilter | undefined, checkedCount: number): void {
  const event = new CustomEvent('war-field-filter-changing', {
    detail: { field: p.field, filter: next, previous },
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  ctl.host.dispatchEvent(event);
  if (event.defaultPrevented) {
    ctl.popup = undefined;
    ctl.host.requestUpdate();
    return;
  }
  if (ctl.host.applyMemberFilter(p.field, next)) {
    ctl.host.dispatchEvent(
      new CustomEvent('war-field-filter-changed', {
        detail: { field: p.field, filter: next, previous },
        bubbles: true,
        composed: true,
      }),
    );
    ctl.popup = undefined;
    const back = ctl.popupReturn;
    void ctl.host.updateComplete.then(() => {
      back?.focus();
      ctl.host.announceMessage(
        ctl.host.a11yText('filterApplied', {
          field: ctl.captionOf(p.field),
          members: checkedCount,
          rows: ctl.host.a11yRowCount(),
        }),
      );
    });
  }
  ctl.host.requestUpdate();
}

/** Applies the value settings of the field list. */
export function applyValueSettings(ctl: PivotLayoutController): void {
  const d = ctl.dialog;
  if (!d) return;
  const v = ctl.model.working.values.find((x) => x.id === d.id);
  ctl.dialog = undefined;
  if (!v) return;
  const auto = ctl.t('value.autoCaption', {
    summary: d.summaryType,
    field: ctl.captionOf(v.field),
  });
  const custom =
    d.caption && d.caption !== auto && d.caption !== ctl.valueCaption(v);
  const patch: Partial<WarPivotGridValueItem> = {
    summaryType: d.summaryType,
  };
  if (custom) patch.caption = d.caption;
  else if (v.caption === undefined) delete patch.caption;
  ctl.model.updateValue(d.id, patch, 'api');
  ctl.host.dispatchEvent(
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
  ctl.host.requestUpdate();
}
