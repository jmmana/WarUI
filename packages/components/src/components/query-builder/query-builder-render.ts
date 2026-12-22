import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  checkQueryRule,
  findQueryField,
  getFieldOperators,
  getOperatorLabel,
  isQueryGroup,
  type QueryGroup,
  type QueryIssueCode,
  type QueryRule,
} from '@warlockcode/warui-core/query-builder/api';
import { withField, withOperator } from './query-builder-drafts.js';
import {
  addNode,
  canAdd,
  duplicateNode,
  getNodeName,
  removeNode,
  updateNode,
  type QueryPath,
} from './query-builder-editing.js';
import { renderEditor } from './query-builder-editors.js';
import { icon } from './query-builder-icons.js';
import type { BuilderView } from './query-builder-view.js';

const ISSUE_KEYS: Readonly<Record<QueryIssueCode, string>> = {
  'missing-value': 'queryBuilderMissingValue',
  'invalid-value': 'queryBuilderInvalidValue',
  'range-order': 'queryBuilderRangeOrder',
  'unknown-field': 'queryBuilderUnknownField',
  'unknown-operator': 'queryBuilderUnknownOperator',
};

const readChoice = (event: Event): string =>
  (event.target as HTMLSelectElement).value;

/** The drag handle, when reordering is on. */
function renderHandle(view: BuilderView, path: QueryPath, name: string) {
  if (!view.element.reorderable || view.isDisabled) return nothing;
  const label = view.text('queryBuilderMove', { name });
  const forward = (event: Event) => view.reorder(event, path);
  return html`<button
    type="button"
    part="handle button"
    class="icon handle"
    data-focus="handle"
    aria-label=${label}
    title=${label}
    @keydown=${forward}
    @pointerdown=${forward}
  >
    ${icon('handle')}
  </button>`;
}

/** Turn off, duplicate and remove. */
function renderActions(
  view: BuilderView,
  node: QueryRule | QueryGroup,
  path: QueryPath,
) {
  const name = getNodeName(view, path);
  const button = (
    kind: 'disable' | 'duplicate' | 'remove',
    key: string,
    run: () => void,
    isOff = false,
  ) => {
    const label = view.text(key, { name });
    return html`<button
      type="button"
      part="button ${kind}"
      class="icon"
      data-focus=${kind}
      aria-label=${label}
      title=${label}
      aria-pressed=${kind === 'disable' ? String(!!node.disabled) : nothing}
      ?disabled=${view.isDisabled || isOff}
      @click=${run}
    >
      ${icon(kind)}
    </button>`;
  };
  const full = !canAdd(view.element, path.slice(0, -1), node);
  return html`<div part="actions" class="actions">
    ${button('disable', 'queryBuilderDisable', () =>
      updateNode(view, path, { ...node, disabled: !node.disabled }, 'toggle'),
    )}
    ${button('duplicate', 'queryBuilderDuplicate', () => duplicateNode(view, path), full)}
    ${button('remove', 'queryBuilderRemove', () => removeNode(view, path))}
  </div>`;
}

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
    @change=${(event: Event) => choose(readChoice(event))}
  >
    ${all.map(
      ([value, label]) =>
        html`<option value=${value} .selected=${live(value === current)}>
          ${label}
        </option>`,
    )}
  </select>`;
}

/** Field, operator and value of one rule, with its problem. */
function renderRule(view: BuilderView, rule: QueryRule, path: QueryPath) {
  const { element, text } = view;
  const field = findQueryField(element, rule.field);
  const operators = field ? getFieldOperators(element, field) : [];
  const issue = rule.disabled ? undefined : checkQueryRule(rule, element).issue;
  const shown = issue && view.showsIssue(rule) ? issue : undefined;
  const { items } = getParent(view, path);
  return html`<div
    part="rule"
    class="rule"
    role="group"
    aria-label=${text('queryBuilderRuleLabel', {
      index: path[path.length - 1]! + 1,
      total: items.length,
      field: field?.label ?? rule.field,
    })}
    aria-describedby=${shown ? `issue-${path.join('-')}` : nothing}
    data-path=${path.join('.')}
    ?data-off=${rule.disabled}
    ?data-invalid=${shown}
    @focusout=${(event: FocusEvent) => {
      const box = event.currentTarget as HTMLElement;
      if (!box.contains(event.relatedTarget as Node | null)) view.touch(rule);
    }}
  >
    ${renderHandle(view, path, getNodeName(view, path))}
    ${renderChoice(
      view,
      'field',
      rule.field,
      element.fields.map(
        (item) => [item.name, item.label ?? item.name] as const,
      ),
      (name) => updateNode(view, path, withField(element, rule, name)),
    )}
    ${renderChoice(
      view,
      'operator',
      rule.op,
      operators.map((op) => [op, getOperatorLabel(element, op, text)] as const),
      (op) => updateNode(view, path, withOperator(element, rule, op)),
    )}
    <div part="value" class="value">
      ${
        field
          ? renderEditor({
              view,
              rule,
              field,
              setValue: (value, to) => {
                const { value: _value, to: _to, ...rest } = rule;
                updateNode(view, path, {
                  ...rest,
                  ...(value !== undefined && { value }),
                  ...(to !== undefined && { to }),
                });
              },
            })
          : nothing
      }
    </div>
    ${renderActions(view, rule, path)}
    ${
      shown
        ? html`<p part="issue" class="issue" id="issue-${path.join('-')}">
            ${text(ISSUE_KEYS[shown])}
          </p>`
        : nothing
    }
  </div>`;
}

/** The group that holds the node at `path`. */
function getParent(view: BuilderView, path: QueryPath): QueryGroup {
  let group = view.element.value;
  for (const index of path.slice(0, -1))
    group = group.items[index] as QueryGroup;
  return group;
}

/** AND or OR, NOT, and the actions of a group. */
function renderGroupHeader(
  view: BuilderView,
  group: QueryGroup,
  path: QueryPath,
) {
  const { text, isDisabled } = view;
  return html`<div part="group-header" class="header">
    ${path.length ? renderHandle(view, path, getNodeName(view, path)) : nothing}
    <select
      part="join"
      class="join"
      data-focus="join"
      aria-label=${text('queryBuilderMatch')}
      ?disabled=${isDisabled}
      @change=${(event: Event) =>
        updateNode(view, path, {
          ...group,
          join: readChoice(event) as QueryGroup['join'],
        })}
    >
      <option value="and" .selected=${live(group.join === 'and')}>
        ${text('queryBuilderMatchAll')}
      </option>
      <option value="or" .selected=${live(group.join === 'or')}>
        ${text('queryBuilderMatchAny')}
      </option>
    </select>
    <label part="not" class="not"
      ><input
        type="checkbox"
        ?disabled=${isDisabled}
        .checked=${live(group.not === true)}
        @change=${(event: Event) =>
          updateNode(view, path, {
            ...group,
            not: (event.target as HTMLInputElement).checked,
          })}
      />${text('queryBuilderNegate')}</label
    >
    ${path.length ? renderActions(view, group, path) : nothing}
  </div>`;
}

/** "Add rule" and "Add group", and the limit that stops them. */
function renderFooter(view: BuilderView, path: QueryPath) {
  const { element, text, isDisabled } = view;
  const empty = { field: '', op: '' };
  const canRule = canAdd(element, path, empty);
  const canGroup = canAdd(element, path, { join: 'and', items: [empty] });
  const add = (kind: 'rule' | 'group', allowed: boolean) =>
    html`<button
      type="button"
      part="button add-${kind}"
      class="add"
      data-focus=${kind === 'rule' ? 'add' : 'add-group'}
      ?disabled=${isDisabled || !allowed || !element.fields.length}
      @click=${() => addNode(view, path, kind)}
    >
      +
      ${text(kind === 'rule' ? 'queryBuilderAddRule' : 'queryBuilderAddGroup')}
    </button>`;
  return html`<div class="footer">
    ${add('rule', canRule)}
    ${element.maxDepth > 1 ? add('group', canGroup) : nothing}
    ${
      !canRule && !path.length
        ? html`<span part="limit" class="limit"
            >${text('queryBuilderMaxRules', { count: element.maxRules })}</span
          >`
        : nothing
    }
  </div>`;
}

/** A group: header, its rules and groups, and the add buttons. */
export function renderGroup(
  view: BuilderView,
  group: QueryGroup,
  path: QueryPath,
): unknown {
  const { text } = view;
  const label = path.length
    ? text('queryBuilderGroupLabel', {
        index: path[path.length - 1]! + 1,
        total: getParent(view, path).items.length,
        level: path.length + 1,
      })
    : view.element.label || text('queryBuilderLabel');
  const emptyKey = path.length ? 'queryBuilderEmptyGroup' : 'queryBuilderEmpty';
  return html`<div
    part="group"
    class="group"
    role="group"
    aria-label=${label}
    data-path=${path.join('.')}
    data-join=${group.join}
    ?data-off=${group.disabled}
  >
    ${renderGroupHeader(view, group, path)}
    ${
      group.items.length
        ? html`<ul part="items" class="items" role="list">
            ${group.items.map(
              (item, index) =>
                html`<li>
                  ${
                    isQueryGroup(item)
                      ? renderGroup(view, item, [...path, index])
                      : renderRule(view, item, [...path, index])
                  }
                </li>`,
            )}
          </ul>`
        : html`<p part="empty" class="empty">${text(emptyKey)}</p>`
    }
    ${renderFooter(view, path)}
  </div>`;
}
