import { type TemplateResult, html, nothing } from 'lit';
import type { PopupState } from './pivot-layout-aliases.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';
import { PivotLayoutFilterApplyBase } from './pivot-layout-ui-base-filter-apply.js';

/** Renders the value, top N, date and label filter forms of the field list controller. */
export abstract class PivotLayoutFilterFormBase extends PivotLayoutFilterApplyBase {
  protected renderFormFilter(
    p: NonNullable<PivotLayoutController['popup']>,
  ): TemplateResult {
    const input = (field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string) => this.renderFilterInput(p, field, label, type);
    const select = (field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string) => this.renderFilterSelect(p, field, label, options, current);
    if (p.mode === 'topN') return this.renderTopNFilter(p);
    if (p.mode === 'date') return this.renderDateFilter(p);
    const op = p.operator ?? 'greaterThan';
    return html`${select(
      'operator',
      this.t('filter.operator'),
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
    )}${input('value', this.t('filter.value'), 'number')}${op === 'between' ||
    op === 'notBetween'
      ? input('valueTo', this.t('filter.valueTo'), 'number')
      : nothing}`;
  }


  protected renderFilterInput(p: PopupState, field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string): TemplateResult {
    return html`<label
        >${label}
        <input
          type=${type}
          data-field=${field}
          .value=${p[field] ?? ''}
          @input=${(e: Event) => {
            p[field] = (e.target as HTMLInputElement).value;
            this.host.requestUpdate();
          }}
      /></label>`;
  }


  protected renderFilterSelect(p: PopupState, field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string): TemplateResult {
    return html`<label
        >${label}
        <select
          data-field=${field}
          @change=${(e: Event) => {
            (p as Record<string, unknown>)[field] = (
              e.target as HTMLSelectElement
            ).value;
            this.host.requestUpdate();
          }}
        >
          ${options.map(
            (o) =>
              html`<option value=${o} ?selected=${current === o}>${o}</option>`,
          )}
        </select></label
      >`;
  }


  protected renderTopNFilter(p: PopupState): TemplateResult {
    const input = (field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string) => this.renderFilterInput(p, field, label, type);
    const select = (field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string) => this.renderFilterSelect(p, field, label, options, current);
    return html`${select(
      'direction',
      this.t('filter.direction'),
      ['top', 'bottom'],
      p.direction ?? 'top',
    )}${input('count', this.t('filter.count'), 'number')}${select(
      'ties',
      this.t('filter.ties'),
      ['strict', 'includeTies'],
      p.ties ?? 'strict',
    )}`;
  }


  protected renderDateFilter(p: PopupState): TemplateResult {
    const input = (field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo', label: string, type: string) => this.renderFilterInput(p, field, label, type);
    const select = (field: 'operator' | 'direction' | 'ties', label: string, options: readonly string[], current: string) => this.renderFilterSelect(p, field, label, options, current);
    const op = p.operator ?? 'between';
    return html`${select(
      'operator',
      this.t('filter.operator'),
      ['between', 'before', 'after', 'equals'],
      op,
    )}${input('dateFrom', this.t('filter.from'), 'date')}${op === 'between'
      ? input('dateTo', this.t('filter.dateTo'), 'date')
      : nothing}`;
  }


  protected renderPopupType(p: PopupState): TemplateResult {
              return html`<label
                >${this.t('filter.type')}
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
                    this.host.requestUpdate();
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


  protected renderLabelOperator(p: PopupState): TemplateResult {
                  return html`<label
                        >${this.t('filter.operator')}
                        <select
                          data-field="operator"
                          @change=${(e: Event) => {
                            p.operator = (e.target as HTMLSelectElement).value;
                            this.host.requestUpdate();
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


  protected renderLabelValue(p: PopupState): TemplateResult {
                      return html`<label
                        >${this.t('filter.value')}
                        <input
                          type="text"
                          data-field="value"
                          .value=${p.value ?? ''}
                          @input=${(e: Event) => {
                            p.value = (e.target as HTMLInputElement).value;
                            this.host.requestUpdate();
                          }}
                      /></label>
                      ${
                        p.operator === 'between' || p.operator === 'notBetween'
                          ? html`<label
                              >${this.t('filter.valueTo')}
                              <input
                                type="text"
                                data-field="valueTo"
                                .value=${p.valueTo ?? ''}
                                @input=${(e: Event) => {
                                  p.valueTo = (
                                    e.target as HTMLInputElement
                                  ).value;
                                  this.host.requestUpdate();
                                }}
                            /></label>`
                          : nothing
                      }`;
  }


  protected renderLabelFilter(p: PopupState): TemplateResult {
    return html`${this.renderLabelOperator(p)}${this.renderLabelValue(p)}`;
  }
}
