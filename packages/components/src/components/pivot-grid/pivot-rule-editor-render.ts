import { type TemplateResult, html, nothing } from 'lit';
import type { WarPivotGridConditionalRule } from './pivot-rules.js';
import { type RuleEditorProps, OPS } from './pivot-rule-editor-types.js';
import { formatLocaleNumber, parseLocaleNumber } from './pivot-rule-editor-numbers.js';

type RuleLabels = NonNullable<RuleEditorProps['options']['labels']>;

/** Keeps Tab inside the dialog and closes it on Escape. */
function trapFocus(p: RuleEditorProps, e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation();
    p.onCancel();
  } else if (e.key === 'Tab') {
    const box = e.currentTarget as HTMLElement;
    const els = box.querySelectorAll<HTMLElement>('select,input,button');
    const first = els[0];
    const last = els[els.length - 1];
    const active = (box.getRootNode() as ShadowRoot).activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first?.focus();
    }
  }
}

/** Locale-aware number input of a rule field. */
function renderNumberInput(
  p: RuleEditorProps,
  i: number,
  key: 'value' | 'value2' | 'n',
  v: number | undefined,
) {
  return html`<input
    data-field=${key}
    type="text"
    inputmode="decimal"
    aria-label=${key}
    .value=${formatLocaleNumber(v, p.locale)}
    @change=${(e: Event) => {
      const parsed = parseLocaleNumber(
        (e.target as HTMLInputElement).value,
        p.locale,
      );
      p.onChange(i, {
        [key]: parsed,
      });
    }}
  />`;
}

/** Operator and operands of a threshold rule. */
function renderThresholdFields(
  p: RuleEditorProps,
  r: Extract<WarPivotGridConditionalRule, { type: 'threshold' }>,
  i: number,
) {
  return html`<select
      data-field="operator"
      aria-label="Operator"
      @change=${(e: Event) =>
        p.onChange(i, {
          operator: (e.target as HTMLSelectElement).value,
        } as Partial<WarPivotGridConditionalRule>)}
    >
      ${OPS.map((o) => html`<option value=${o} ?selected=${o === r.operator}>${o}</option>`)}
    </select>
    ${renderNumberInput(p, i, 'value', r.value)}${r.operator === 'between' || r.operator === 'notBetween' ? renderNumberInput(p, i, 'value2', r.value2) : nothing}${r.operator === 'topN' || r.operator === 'bottomN' ? renderNumberInput(p, i, 'n', r.n) : nothing}`;
}

/** Fields, domain and priority controls of a rule. */
function renderScopeFields(
  p: RuleEditorProps,
  r: WarPivotGridConditionalRule,
  i: number,
) {
  return html`<input
      data-field="fields"
      aria-label="Fields"
      placeholder="fields"
      .value=${(r.scope?.fields ?? []).join(',')}
      @change=${(e: Event) => {
        const v = (e.target as HTMLInputElement).value
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
        p.onChange(i, {
          scope: {
            ...r.scope,
            ...(v.length ? { fields: v } : { fields: undefined }),
          },
        });
      }}
    />
    <select
      data-field="domain"
      aria-label="Domain"
      @change=${(e: Event) =>
        p.onChange(i, {
          scope: {
            ...r.scope,
            domain: (e.target as HTMLSelectElement).value as 'table',
          },
        })}
    >
      ${['table', 'row', 'column'].map(
        (d) =>
          html`<option
            value=${d}
            ?selected=${(r.scope?.domain ?? 'table') === d}
          >
            ${d}
          </option>`,
      )}
    </select>`;
}

/** Priority input of a rule. */
function renderPriorityInput(
  p: RuleEditorProps,
  r: WarPivotGridConditionalRule,
  i: number,
) {
  return html`<input
    data-field="priority"
    type="text"
    inputmode="decimal"
    aria-label="Priority"
    .value=${formatLocaleNumber(r.priority, p.locale)}
    @change=${(e: Event) =>
      p.onChange(i, {
        priority: parseLocaleNumber(
          (e.target as HTMLInputElement).value,
          p.locale,
        ),
      })}
  />`;
}

/** Move and remove buttons of a rule. */
function renderRuleButtons(p: RuleEditorProps, i: number, L: RuleLabels) {
  return html`<button
      type="button"
      data-action="up"
      aria-label="Move up"
      @click=${() => p.onMove(i, -1)}
    >
      ↑
    </button>
    <button
      type="button"
      data-action="down"
      aria-label="Move down"
      @click=${() => p.onMove(i, 1)}
    >
      ↓
    </button>
    <button type="button" data-action="remove" @click=${() => p.onRemove(i)}>
      ${L.remove ?? 'Remove'}
    </button>`;
}

/** Stop-if-true checkbox and description of a rule. */
function renderStopAndDescription(
  p: RuleEditorProps,
  r: WarPivotGridConditionalRule,
  i: number,
) {
  return html`<label
    ><input
      type="checkbox"
      data-field="stopIfTrue"
      .checked=${!!r.stopIfTrue}
      @change=${(e: Event) => p.onChange(i, { stopIfTrue: (e.target as HTMLInputElement).checked })}
    />
    stop</label
  >
  <input
    data-field="description"
    aria-label="Description"
    placeholder="description"
    ?required=${p.requireDescription}
    .value=${r.description ?? ''}
    @change=${(e: Event) => p.onChange(i, { description: (e.target as HTMLInputElement).value })}
  />`;
}

/** One editable rule row. */
function renderRuleRow(
  p: RuleEditorProps,
  r: WarPivotGridConditionalRule,
  i: number,
  types: readonly string[],
  L: RuleLabels,
) {
  const locked = !!r.predicate && !r.predicateId;
  return html`<li class="rule" data-index=${i} data-type=${r.type}>
    <label
      ><input
        type="checkbox"
        data-field="enabled"
        .checked=${r.enabled !== false}
        @change=${(e: Event) => p.onChange(i, { enabled: (e.target as HTMLInputElement).checked })}
      />
      ${r.id ?? `rule-${i}`}</label
    >
    <select
      data-field="type"
      aria-label="Rule type"
      @change=${(e: Event) =>
        p.onChange(i, {
          type: (e.target as HTMLSelectElement).value,
        } as Partial<WarPivotGridConditionalRule>)}
    >
      ${types.map((t) => html`<option value=${t} ?selected=${t === r.type}>${t}</option>`)}
    </select>
    ${r.type === 'threshold' ? renderThresholdFields(p, r, i) : nothing}
    ${renderScopeFields(p, r, i)}${renderPriorityInput(p, r, i)}
    ${renderStopAndDescription(p, r, i)}
    ${
      locked
        ? html`<span class="readonly" data-field="predicate"
            >${L.readOnly ?? 'Custom predicate (read only)'}</span
          >`
        : nothing
    }
    ${renderRuleButtons(p, i, L)}
  </li>`;
}

/** Renders the rule editor dialog. */
export function renderRuleEditor(p: RuleEditorProps): TemplateResult {
  const L = p.options.labels ?? {};
  const types = p.options.allowedRuleTypes ?? [
    'threshold',
    'colorScale',
    'dataBar',
    'iconSet',
  ];
  return html`<div
    class="rule-editor"
    part="rule-editor"
    role="dialog"
    aria-modal="true"
    aria-labelledby="re-title"
    @keydown=${(e: KeyboardEvent) => trapFocus(p, e)}
  >
    <h2 id="re-title">${L.title ?? 'Conditional formatting'}</h2>
    <ol class="rules">
      ${p.draft.map((r, i) => renderRuleRow(p, r, i, types, L))}
    </ol>
    ${p.error ? html`<p class="error" role="alert">${p.error}</p>` : nothing}
    <div class="actions">
      <button type="button" data-action="add" @click=${() => p.onAdd()}>
        ${L.add ?? 'Add rule'}
      </button>
      <button type="button" data-action="apply" @click=${() => p.onApply()}>
        ${L.apply ?? 'Apply'}
      </button>
      <button type="button" data-action="cancel" @click=${() => p.onCancel()}>
        ${L.cancel ?? 'Cancel'}
      </button>
    </div>
  </div>`;
}
