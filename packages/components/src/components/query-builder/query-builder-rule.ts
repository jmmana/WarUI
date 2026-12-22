import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  checkQueryRule,
  findQueryField,
  getFieldOperators,
  getOperatorLabel,
  type QueryIssueCode,
  type QueryRule,
  type QueryScalar,
} from '@warlockcode/warui-core/query-builder/api';
import { updateField, updateOperator } from './query-builder-drafts.js';
import {
  getNodeName,
  updateNode,
  type QueryPath,
} from './query-builder-editing.js';
import { renderEditor } from './query-builder-editors.js';
import {
  getChoice,
  getParent,
  renderActions,
  renderHandle,
} from './query-builder-parts.js';
import type { BuilderView } from './query-builder-view.js';

const ISSUE_KEYS: Readonly<Record<QueryIssueCode, string>> = {
  'missing-value': 'queryBuilderMissingValue',
  'invalid-value': 'queryBuilderInvalidValue',
  'range-order': 'queryBuilderRangeOrder',
  'unknown-field': 'queryBuilderUnknownField',
  'unknown-operator': 'queryBuilderUnknownOperator',
};

/** A select whose current choice stays listed even when it is not configured. */
function renderChoice(
  view: BuilderView,
  kind: 'field' | 'operator',
  current: string,
  choices: readonly (readonly [string, string])[],
  choose: (value: string) => void,
) {
  const known = choices.some(([value]) => value === current);
  const all = known ? choices : [...choices, [current, current] as const];
  return html`<select
    part=${kind}
    class=${kind}
    data-focus=${kind}
    aria-label=${view.text(kind === 'field' ? 'queryBuilderField' : 'queryBuilderOperator')}
    ?disabled=${view.isDisabled}
    @change=${(event: Event) => choose(getChoice(event))}
  >
    ${all.map(
      ([value, label]) =>
        html`<option value=${value} .selected=${live(value === current)}>
          ${label}
        </option>`,
    )}
  </select>`;
}

/** The value editor of a rule; a change keeps the rest of the rule. */
function renderValue(view: BuilderView, rule: QueryRule, path: QueryPath) {
  const field = findQueryField(view.element, rule.field);
  if (!field) return nothing;
  const setValue = (value: QueryRule['value'], to?: QueryScalar) => {
    const next: QueryRule = {
      field: rule.field,
      op: rule.op,
      ...(rule.disabled && { disabled: true }),
      ...(value !== undefined && { value }),
      ...(to !== undefined && { to }),
    };
    updateNode(view, path, next);
  };
  return renderEditor({ view, rule, field, setValue });
}

/** The field and operator selects of a rule. */
function renderSelects(view: BuilderView, rule: QueryRule, path: QueryPath) {
  const { element, text } = view;
  const field = findQueryField(element, rule.field);
  const operators = field ? getFieldOperators(element, field) : [];
  const fields = element.fields.map(
    (item) => [item.name, item.label ?? item.name] as const,
  );
  return html`${renderChoice(view, 'field', rule.field, fields, (name) =>
    updateNode(view, path, updateField(element, rule, name)),
  )}
  ${renderChoice(
    view,
    'operator',
    rule.op,
    operators.map((op) => [op, getOperatorLabel(element, op, text)] as const),
    (op) => updateNode(view, path, updateOperator(element, rule, op)),
  )}`;
}

/** One rule: its selects, value, actions and problem. */
export function renderRule(
  view: BuilderView,
  rule: QueryRule,
  path: QueryPath,
) {
  const { element, text } = view;
  const issue = rule.disabled ? undefined : checkQueryRule(rule, element).issue;
  const shown = issue && view.showsIssue(rule) ? issue : undefined;
  const id = `issue-${path.join('-')}`;
  const label = text('queryBuilderRuleLabel', {
    index: path[path.length - 1]! + 1,
    total: getParent(view, path).items.length,
    field: findQueryField(element, rule.field)?.label ?? rule.field,
  });
  return html`<div
    part="rule"
    class="rule"
    role="group"
    aria-label=${label}
    aria-describedby=${shown ? id : nothing}
    data-path=${path.join('.')}
    ?data-off=${rule.disabled}
    ?data-invalid=${shown}
    @focusout=${(event: FocusEvent) => {
      const box = event.currentTarget as HTMLElement;
      if (!box.contains(event.relatedTarget as Node | null)) view.touch(rule);
    }}
  >
    ${renderHandle(view, path, getNodeName(view, path))}
    ${renderSelects(view, rule, path)}
    <div part="value" class="value">${renderValue(view, rule, path)}</div>
    ${renderActions(view, rule, path)}
    ${
      shown
        ? html`<p part="issue" class="issue" id=${id}>
            ${text(ISSUE_KEYS[shown])}
          </p>`
        : nothing
    }
  </div>`;
}
