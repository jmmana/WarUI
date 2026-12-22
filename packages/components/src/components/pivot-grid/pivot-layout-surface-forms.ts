import { type TemplateResult, html, nothing } from 'lit';
import type { PopupState } from './pivot-layout-aliases.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';

/** Renders the form filter of the field list. */
export function renderFormFilter(ctl: PivotLayoutController, p: NonNullable<PivotLayoutController['popup']>): TemplateResult {
  const input = (field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string) => renderFilterInput(ctl, p, field, label, type);
  const select = (field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string) => renderFilterSelect(ctl, p, field, label, options, current);
  if (p.mode === 'topN') return renderTopNFilter(ctl, p);
  if (p.mode === 'date') return renderDateFilter(ctl, p);
  const op = p.operator ?? 'greaterThan';
  return html`${select(
    'operator',
    ctl.t('filter.operator'),
    [
      'equals',
      'notEquals',
      'greaterThan',
      'greaterOrEqual',
      'lessThan',
      'lessOrEqual',
      'between',
      'notBetween',
    ],
    op,
  )}${input('value', ctl.t('filter.value'), 'number')}${op === 'between' ||
  op === 'notBetween'
    ? input('valueTo', ctl.t('filter.valueTo'), 'number')
    : nothing}`;
}

/** Renders the filter input of the field list. */
export function renderFilterInput(ctl: PivotLayoutController, p: PopupState, field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string): TemplateResult {
  return html`<label
      >${label}
      <input
        type=${type}
        data-field=${field}
        .value=${p[field] ?? ''}
        @input=${(e: Event) => {
          p[field] = (e.target as HTMLInputElement).value;
          ctl.host.requestUpdate();
        }}
    /></label>`;
}

/** Renders the filter select of the field list. */
export function renderFilterSelect(ctl: PivotLayoutController, p: PopupState, field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string): TemplateResult {
  return html`<label
      >${label}
      <select
        data-field=${field}
        @change=${(e: Event) => {
          (p as Record<string, unknown>)[field] = (
            e.target as HTMLSelectElement
          ).value;
          ctl.host.requestUpdate();
        }}
      >
        ${options.map(
          (o) =>
            html`<option value=${o} ?selected=${current === o}>${o}</option>`,
        )}
      </select></label
    >`;
}

/** Renders the top N filter of the field list. */
export function renderTopNFilter(ctl: PivotLayoutController, p: PopupState): TemplateResult {
  const input = (field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string) => renderFilterInput(ctl, p, field, label, type);
  const select = (field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string) => renderFilterSelect(ctl, p, field, label, options, current);
  return html`${select(
    'direction',
    ctl.t('filter.direction'),
    ['top', 'bottom'],
    p.direction ?? 'top',
  )}${input('count', ctl.t('filter.count'), 'number')}${select(
    'ties',
    ctl.t('filter.ties'),
    ['strict', 'includeTies'],
    p.ties ?? 'strict',
  )}`;
}

/** Renders the date filter of the field list. */
export function renderDateFilter(ctl: PivotLayoutController, p: PopupState): TemplateResult {
  const input = (field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string) => renderFilterInput(ctl, p, field, label, type);
  const select = (field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string) => renderFilterSelect(ctl, p, field, label, options, current);
  const op = p.operator ?? 'between';
  return html`${select(
    'operator',
    ctl.t('filter.operator'),
    ['between', 'before', 'after', 'equals'],
    op,
  )}${input('dateFrom', ctl.t('filter.from'), 'date')}${op === 'between'
    ? input('dateTo', ctl.t('filter.dateTo'), 'date')
    : nothing}`;
}

/** Renders the popup type of the field list. */
export function renderPopupType(ctl: PivotLayoutController, p: PopupState): TemplateResult {
            return html`<label
              >${ctl.t('filter.type')}
              <select
                data-action="filter-type"
                @change=${(e: Event) => {
                  const v = (e.target as HTMLSelectElement).value;
                  p.mode =
                    v === 'label' ||
                    v === 'value' ||
                    v === 'topN' ||
                    v === 'date'
                      ? v
                      : 'members';
                  p.operator =
                    p.mode === 'value'
                      ? 'greaterThan'
                      : p.mode === 'date'
                        ? 'between'
                        : 'contains';
                  p.error = undefined;
                  ctl.host.requestUpdate();
                }}
              >
                <option value="members" ?selected=${p.mode !== 'label'}>
                  Members
                </option>
                <option value="label" ?selected=${p.mode === 'label'}>
                  Label
                </option>
                <option value="value" ?selected=${p.mode === 'value'}>
                  Value
                </option>
                <option value="topN" ?selected=${p.mode === 'topN'}>
                  Top N
                </option>
                <option value="date" ?selected=${p.mode === 'date'}>
                  Date
                </option>
              </select></label
            >`;
}

/** Renders the label operator of the field list. */
export function renderLabelOperator(ctl: PivotLayoutController, p: PopupState): TemplateResult {
                return html`<label
                      >${ctl.t('filter.operator')}
                      <select
                        data-field="operator"
                        @change=${(e: Event) => {
                          p.operator = (e.target as HTMLSelectElement).value;
                          ctl.host.requestUpdate();
                        }}
                      >
                        ${[
                          'contains',
                          'notContains',
                          'beginsWith',
                          'notBeginsWith',
                          'endsWith',
                          'notEndsWith',
                          'equals',
                          'notEquals',
                          'between',
                          'notBetween',
                          'greaterThan',
                          'lessThan',
                        ].map(
                          (o) =>
                            html`<option
                              value=${o}
                              ?selected=${(p.operator ?? 'contains') === o}
                            >
                              ${o}
                            </option>`,
                        )}
                      </select></label
                    >`;
}

/** Renders the label value of the field list. */
export function renderLabelValue(ctl: PivotLayoutController, p: PopupState): TemplateResult {
                    return html`<label
                      >${ctl.t('filter.value')}
                      <input
                        type="text"
                        data-field="value"
                        .value=${p.value ?? ''}
                        @input=${(e: Event) => {
                          p.value = (e.target as HTMLInputElement).value;
                          ctl.host.requestUpdate();
                        }}
                    /></label>
                    ${
                      p.operator === 'between' || p.operator === 'notBetween'
                        ? html`<label
                            >${ctl.t('filter.valueTo')}
                            <input
                              type="text"
                              data-field="valueTo"
                              .value=${p.valueTo ?? ''}
                              @input=${(e: Event) => {
                                p.valueTo = (
                                  e.target as HTMLInputElement
                                ).value;
                                ctl.host.requestUpdate();
                              }}
                          /></label>`
                        : nothing
                    }`;
}

/** Renders the label filter of the field list. */
export function renderLabelFilter(ctl: PivotLayoutController, p: PopupState): TemplateResult {
  return html`${renderLabelOperator(ctl, p)}${renderLabelValue(ctl, p)}`;
}
