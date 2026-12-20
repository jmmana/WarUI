/** The conditional formatting rule editor dialog. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGridConditionalRule } from './pivot-rules.js';

export interface WarPivotGridRuleEditorLabels {
  title?: string;
  apply?: string;
  cancel?: string;
  add?: string;
  remove?: string;
  readOnly?: string;
}

export interface WarPivotGridRuleEditorOptions {
  enabled?: boolean;
  allowedRuleTypes?: readonly WarPivotGridConditionalRule['type'][];
  allowFormatEditing?: boolean;
  labels?: WarPivotGridRuleEditorLabels;
}

export interface WarPivotGridRulesDiff {
  added: readonly string[];
  removed: readonly string[];
  changed: readonly string[];
}

const OPS = [
  'gt',
  'gte',
  'lt',
  'lte',
  'eq',
  'neq',
  'between',
  'notBetween',
  'topN',
  'bottomN',
  'aboveAverage',
  'belowAverage',
  'isEmpty',
];

/** Parses a number typed in a locale, e.g. `1.234,5` in de-DE. */
export function parseLocaleNumber(
  text: string,
  locale?: string,
): number | undefined {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const clean = text
    .trim()
    .split(group)
    .join('')
    .split(decimal)
    .join('.')
    .replace(/\s/g, '');
  if (clean === '' || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(clean)) return undefined;
  return Number(clean);
}

export function formatLocaleNumber(
  v: number | undefined,
  locale?: string,
): string {
  return v === undefined
    ? ''
    : new Intl.NumberFormat(locale, { maximumFractionDigits: 10 }).format(v);
}

export function diffRules(
  before: readonly WarPivotGridConditionalRule[],
  after: readonly WarPivotGridConditionalRule[],
): WarPivotGridRulesDiff {
  const id = (r: WarPivotGridConditionalRule, i: number) => r.id ?? `rule-${i}`;
  const a = new Map(before.map((r, i) => [id(r, i), JSON.stringify(r)]));
  const b = new Map(after.map((r, i) => [id(r, i), JSON.stringify(r)]));
  return {
    added: [...b.keys()].filter((k) => !a.has(k)),
    removed: [...a.keys()].filter((k) => !b.has(k)),
    changed: [...b.keys()].filter((k) => a.has(k) && a.get(k) !== b.get(k)),
  };
}

export interface RuleEditorProps {
  draft: readonly WarPivotGridConditionalRule[];
  options: WarPivotGridRuleEditorOptions;
  locale: string | undefined;
  error: string | undefined;
  requireDescription: boolean;
  onChange(index: number, patch: Partial<WarPivotGridConditionalRule>): void;
  onAdd(): void;
  onRemove(index: number): void;
  onMove(index: number, delta: number): void;
  onApply(): void;
  onCancel(): void;
}

export function renderRuleEditor(p: RuleEditorProps): TemplateResult {
  const L = p.options.labels ?? {};
  const types = p.options.allowedRuleTypes ?? [
    'threshold',
    'colorScale',
    'dataBar',
    'iconSet',
  ];
  const trap = (e: KeyboardEvent) => {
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
  };
  const num = (
    i: number,
    key: 'value' | 'value2' | 'n',
    v: number | undefined,
  ) =>
    html`<input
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
  return html`<div
    class="rule-editor"
    part="rule-editor"
    role="dialog"
    aria-modal="true"
    aria-labelledby="re-title"
    @keydown=${trap}
  >
    <h2 id="re-title">${L.title ?? 'Conditional formatting'}</h2>
    <ol class="rules">
      ${p.draft.map((r, i) => {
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
          ${
            r.type === 'threshold'
              ? html`<select
                    data-field="operator"
                    aria-label="Operator"
                    @change=${(e: Event) =>
                      p.onChange(i, {
                        operator: (e.target as HTMLSelectElement).value,
                      } as Partial<WarPivotGridConditionalRule>)}
                  >
                    ${OPS.map((o) => html`<option value=${o} ?selected=${o === r.operator}>${o}</option>`)}
                  </select>
                  ${num(i, 'value', r.value)}${r.operator === 'between' || r.operator === 'notBetween' ? num(i, 'value2', r.value2) : nothing}${r.operator === 'topN' || r.operator === 'bottomN' ? num(i, 'n', r.n) : nothing}`
              : nothing
          }
          <input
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
          </select>
          <input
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
          />
          <label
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
          />
          ${
            locked
              ? html`<span class="readonly" data-field="predicate"
                  >${L.readOnly ?? 'Custom predicate (read only)'}</span
                >`
              : nothing
          }
          <button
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
          <button
            type="button"
            data-action="remove"
            @click=${() => p.onRemove(i)}
          >
            ${L.remove ?? 'Remove'}
          </button>
        </li>`;
      })}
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
