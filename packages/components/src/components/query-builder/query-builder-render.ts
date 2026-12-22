import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  isQueryGroup,
  type QueryGroup,
} from '@warlockcode/warui-core/query-builder/api';
import {
  canAdd,
  createNode,
  getNodeName,
  updateNode,
  type QueryPath,
} from './query-builder-editing.js';
import {
  getChoice,
  getParent,
  renderActions,
  renderHandle,
} from './query-builder-parts.js';
import { renderRule } from './query-builder-rule.js';
import type { BuilderView } from './query-builder-view.js';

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
          join: getChoice(event) as QueryGroup['join'],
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
      @click=${() => createNode(view, path, kind)}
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
