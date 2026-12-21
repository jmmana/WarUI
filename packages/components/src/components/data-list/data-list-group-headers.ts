import { html,nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { Row,WarDataListGroupHeaderContext } from './data-list-types.js';
import type { WarDataListGroup } from './grouping.js';
import { buildIndex } from './grouping.js';
import type { WarDataListTemplateResult } from './types.js';
import { groupingStore } from './data-list-nodes-details.js';
import { warnGrouping } from './data-list-scroll-grouping-persist.js';
import { getGroupItemsOf } from './data-list-tree-groups.js';

/** Executes restoreGrouping for WarDataList. */
export function applyGrouping(host: DataListHost): void {
  if (!host.groupingPersistKey) return;
  try {
    const text = groupingStore(host)?.getItem(host.groupingPersistKey);
    if (text) host.setGroupingState(text);
  } catch {
    /* ignore */
  }
}

/** Executes jumpToLetter for WarDataList. */
export function jumpToLetter(host: DataListHost, letter: string): boolean {
  const entry = buildIndex(host.groupTree, {
    locale: host.groupLocale,
    alphabet: host.indexAlphabet,
  }).find((candidate) => candidate.letter === letter && candidate.groupId);
  if (!entry?.groupId) return false;
  const target = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>('[data-group-id]') ??
      []),
  ].find((el) => el.dataset['groupId'] === entry.groupId);
  if (!target) return false;
  target.scrollIntoView?.({ block: 'start' });
  target.querySelector<HTMLElement>('button')?.focus();
  host.event('indexJump', { letter, groupId: entry.groupId });
  return true;
}

/** Executes headerId for WarDataList. */
export function headerId(host: DataListHost, group: WarDataListGroup): string {
  return `gh-${group.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

type HeaderContent = WarDataListTemplateResult | string | undefined;

/** Runs a user header callback and warns when it throws. */
function resolveHeaderHook(host: DataListHost, name: string, run: () => HeaderContent): HeaderContent {
  try {
    return run();
  } catch (error) {
    warnGrouping(host, `${name} threw: ${String(error)}`);
    return undefined;
  }
}

/** Renders the group selection checkbox. */
function renderGroupCheckbox(host: DataListHost, group: WarDataListGroup) {
  const state = host.groupSelection
    ? host.getGroupSelectionState(group.id)
    : undefined;
  return state
    ? html`<input
        type="checkbox"
        class="group-check"
        aria-label=${`Select group ${group.label}`}
        .checked=${state === 'checked'}
        .indeterminate=${state === 'indeterminate'}
        @change=${() => host.toggleGroupSelection(group.id)}
      />`
    : nothing;
}

/** Renders the group label as a collapse toggle or static text. */
function renderGroupToggle(host: DataListHost, group: WarDataListGroup, collapsed: boolean, body: unknown) {
  return host.collapsibleGroups
    ? html`<button
        type="button"
        class="group-toggle"
        aria-expanded=${String(!collapsed)}
        @click=${() => host.toggleGroup(group.id)}
        @keydown=${(event: KeyboardEvent) => onHeaderKey(host, event)}
      >
        ${body}
      </button>`
    : html`<span class="group-toggle static">${body}</span>`;
}

/** Executes renderGroupHeader for WarDataList. */
export function renderGroupHeader(host: DataListHost, group: WarDataListGroup, collapsed: boolean) {
  const context: WarDataListGroupHeaderContext = {
    key: group.key,
    label: group.label,
    count: group.count,
    collapsed,
    level: group.level,
  };
  const custom = host.groupHeaderTemplate
    ? resolveHeaderHook(host, 'groupHeaderTemplate', () =>
        host.groupHeaderTemplate!(context),
      )
    : undefined;
  const summary = host.groupSummary
    ? resolveHeaderHook(host, 'groupSummary', () =>
        host.groupSummary!({ ...context, items: getGroupItemsOf(host, group) }),
      )
    : undefined;
  const id = headerId(host, group);
  const body =
    custom ?? html`<span class="group-label">${group.label}</span>`;
  return html`<div
    role="heading"
    aria-level=${group.level + 2}
    class=${`group-header${host.stickyGroupHeaders ? ' sticky' : ''}`}
    id=${id}
    part="group-header"
    data-group-id=${group.id}
    data-level=${group.level}
    data-collapsed=${String(collapsed)}
    style=${styleMap({ '--_glevel': String(group.level) })}
  >
    ${renderGroupCheckbox(host, group)}
    ${renderGroupToggle(host, group, collapsed, body)}
    ${
      host.showGroupCount
        ? html`<span class="group-count" aria-label=${`${group.count} items`}
            >${group.count}</span
          >`
        : nothing
    }
    ${summary !== undefined ? html`<span class="group-summary">${summary}</span>` : nothing}
  </div>`;
}

/** Executes onHeaderKey for WarDataList. */
export function onHeaderKey(host: DataListHost, event: KeyboardEvent): void {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const all = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
      `.group-toggle, ${ITEM_SELECTOR}`,
    ) ?? []),
  ];
  const at = all.indexOf(event.currentTarget as HTMLElement);
  const next = all[at + (event.key === 'ArrowDown' ? 1 : -1)];
  if (next) {
    event.preventDefault();
    next.focus();
  }
}

/** Executes renderTreeAffordances for WarDataList. */
export function renderTreeAffordances(host: DataListHost, row: Row) {
  const node = row.node;
  if (!node) return nothing;
  const expanded = host.expandedNodes.has(row.key);
  const state = host.groupSelection
    ? host.getNodeSelectionState(row.key)
    : undefined;
  return html`<span
      class="indent"
      aria-hidden="true"
      style=${styleMap({ '--_depth': String(node.level) })}
    ></span
    >${
      node.hasChildren
        ? html`<button
            type="button"
            class="expander"
            tabindex="-1"
            aria-label=${expanded ? 'Collapse' : 'Expand'}
            data-expanded=${String(expanded)}
            @click=${(event: Event) => {
              event.stopPropagation();
              host.toggleNode(row.key);
            }}
          >
            ${expanded ? (host.icons?.collapse ?? '▾') : (host.icons?.expand ?? '▸')}
          </button>`
        : html`<span class="expander spacer" aria-hidden="true"></span>`
    }${
      state
        ? html`<input
            type="checkbox"
            class="node-check"
            tabindex="-1"
            aria-label=${`Select ${host.label(row)}`}
            .checked=${state === 'checked'}
            .indeterminate=${state === 'indeterminate'}
            @click=${(event: Event) => event.stopPropagation()}
            @change=${() => host.toggleNodeSelection(row.key)}
          />`
        : nothing
    }`;
}
