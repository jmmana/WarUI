/** The query builder panel; loaded only when it is first opened. */
import { html, type TemplateResult } from 'lit';

export interface WarSearchBoxCondition {
  field: string;
  operator: 'is' | 'is-not';
  value: string;
}

/** Writes conditions as the text a user could have typed. */
export function conditionsToQuery(
  conditions: readonly WarSearchBoxCondition[],
): string {
  return conditions
    .filter((condition) => condition.value.trim())
    .map((condition) => {
      const value = condition.value.trim();
      const quoted = /\s/.test(value) ? `"${value}"` : value;
      return `${condition.operator === 'is-not' ? '-' : ''}${condition.field ? `${condition.field}:` : ''}${quoted}`;
    })
    .join(' ');
}

/** Reads the conditions back from query text. */
export function queryToConditions(query: string): WarSearchBoxCondition[] {
  const found: WarSearchBoxCondition[] = [];
  for (const match of query.matchAll(
    /(-)?(?:([\p{L}_]+):)?(?:"([^"]*)"|(\S+))/gu,
  ))
    found.push({
      field: match[2] ?? '',
      operator: match[1] ? 'is-not' : 'is',
      value: match[3] ?? match[4] ?? '',
    });
  return found;
}

export interface BuilderView {
  fields: readonly string[];
  rows: readonly WarSearchBoxCondition[];
  query: string;
  message: (key: string) => string;
  change: (rows: WarSearchBoxCondition[]) => void;
}

/** Renders a single field/operator/value condition row inside the query builder. */
function renderBuilderRow(row: WarSearchBoxCondition, index: number, fields: readonly string[], message: (key: string) => string, patch: (index: number, part: Partial<WarSearchBoxCondition>) => void, value: (event: Event) => string, remove: (index: number) => void): TemplateResult {
  return (
        html`<div class="meta">
          <select
            aria-label=${message('searchBoxBuilderField')}
            @change=${(event: Event) => patch(index, { field: value(event) })}
          >
            ${['', ...fields].map(
              (field) =>
                html`<option value=${field} ?selected=${field === row.field}>
                  ${field || message('searchBoxBuilderAny')}
                </option>`,
            )}
          </select>
          <select
            aria-label=${message('searchBoxBuilderOperator')}
            @change=${(event: Event) =>
              patch(index, {
                operator: value(event) as WarSearchBoxCondition['operator'],
              })}
          >
            <option value="is" ?selected=${row.operator === 'is'}>
              ${message('searchBoxBuilderIs')}
            </option>
            <option value="is-not" ?selected=${row.operator === 'is-not'}>
              ${message('searchBoxBuilderIsNot')}
            </option>
          </select>
          <input
            class="builder-value"
            aria-label=${message('searchBoxBuilderValue')}
            .value=${row.value}
            @input=${(event: Event) => patch(index, { value: value(event) })}
          />
          <button
            type="button"
            aria-label=${message('searchBoxBuilderRemove')}
            @click=${() => remove(index)}
          >
            ×
          </button>
        </div>`
  );
}

export function renderBuilder(view: BuilderView): TemplateResult {
  const { rows, fields, message } = view;
  const patch = (index: number, part: Partial<WarSearchBoxCondition>) =>
    view.change(
      rows.map((row, at) => (at === index ? { ...row, ...part } : row)),
    );
  const value = (event: Event): string =>
    (event.currentTarget as HTMLInputElement | HTMLSelectElement).value;
  return html`<fieldset class="builder" part="builder">
    <legend>${message('searchBoxBuilder')}</legend>
    ${rows.map(
      (row, index) => renderBuilderRow(row, index, fields, message, patch, value, (i) => view.change(rows.filter((_, at) => at !== i))),
    )}
    <button
      type="button"
      class="builder-add"
      @click=${() =>
        view.change([...rows, { field: '', operator: 'is', value: '' }])}
    >
      ${message('searchBoxBuilderAdd')}
    </button>
    <output>${view.query}</output>
  </fieldset>`;
}
