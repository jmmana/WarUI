import {
  countQueryRules,
  getQueryDepth,
  getQueryNode,
  insertQueryNode,
  isQueryGroup,
  removeQueryNode,
  setQueryNode,
  type QueryGroup,
  type QueryNode,
} from '@warlockcode/warui-core/query-builder/api';
import { createRule } from './query-builder-drafts.js';
import type { WarQueryChangeReason } from './query-builder-types.js';
import type { WarQueryBuilder } from './war-query-builder.js';

export type QueryPath = readonly number[];

/** What the editing actions need from their element. */
export interface EditingHost {
  readonly element: WarQueryBuilder;
  readonly text: (key: string, values?: Record<string, unknown>) => string;
  readonly commit: (
    next: QueryGroup,
    reason: WarQueryChangeReason,
    path: QueryPath,
  ) => boolean;
  readonly announce: (message: string) => void;
}

/** Moves focus to a control of the node at `path`, once it is drawn. */
export async function focusNode(
  element: WarQueryBuilder,
  path: QueryPath,
  control: string,
): Promise<void> {
  await element.updateComplete;
  const node = element.renderRoot.querySelector(
    `[data-path="${path.join('.')}"]`,
  );
  node?.querySelector<HTMLElement>(`[data-focus="${control}"]`)?.focus();
}

/** "rule 2 of 3" or "group 1 of 2", for messages and button names. */
export function getNodeName(
  host: Pick<EditingHost, 'element' | 'text'>,
  path: QueryPath,
): string {
  if (!path.length) return host.text('queryBuilderRootName');
  const parent = getQueryNode(
    host.element.value,
    path.slice(0, -1),
  ) as QueryGroup;
  const node = getQueryNode(host.element.value, path)!;
  const key = isQueryGroup(node)
    ? 'queryBuilderGroupName'
    : 'queryBuilderRuleName';
  const index = path[path.length - 1]! + 1;
  return host.text(key, { index, total: parent.items.length });
}

/** How many rules and group levels can still be added. */
export function canAdd(
  element: WarQueryBuilder,
  parent: QueryPath,
  node: QueryNode,
): boolean {
  const rules = countQueryRules(element.value) + countQueryRules(node);
  return (
    rules <= element.maxRules &&
    parent.length + 1 + getQueryDepth(node) <= element.maxDepth
  );
}

/** Appends a rule or a group to the group at `parent` and focuses it. */
export function addNode(
  host: EditingHost,
  parent: QueryPath,
  kind: 'rule' | 'group',
): void {
  const { element, text } = host;
  if (!element.fields.length) return;
  const rule = createRule(element);
  const node: QueryNode =
    kind === 'rule' ? rule : { join: 'and', items: [rule] };
  if (!canAdd(element, parent, node)) return;
  const group = getQueryNode(element.value, parent) as QueryGroup;
  const path = [...parent, group.items.length];
  const next = insertQueryNode(element.value, parent, group.items.length, node);
  if (!host.commit(next, 'add', path)) return;
  host.announce(
    text('queryBuilderAdded', { name: getNodeName(host, path) }),
  );
  void focusNode(element, path, kind === 'rule' ? 'field' : 'join');
}

/** Removes a node; focus goes to the next sibling, else the previous, else "Add rule". */
export function removeNode(host: EditingHost, path: QueryPath): void {
  const { element, text } = host;
  const name = getNodeName(host, path);
  const next = removeQueryNode(element.value, path);
  if (!host.commit(next, 'remove', path)) return;
  host.announce(text('queryBuilderRemoved', { name }));
  const parent = path.slice(0, -1);
  const { items } = getQueryNode(next, parent) as QueryGroup;
  if (!items.length) return void focusNode(element, parent, 'add');
  const index = Math.min(path[path.length - 1]!, items.length - 1);
  const sibling = items[index]!;
  const control = isQueryGroup(sibling) ? 'join' : 'field';
  void focusNode(element, [...parent, index], control);
}

/** Puts a copy of a node right after it. */
export function duplicateNode(host: EditingHost, path: QueryPath): void {
  const { element, text } = host;
  const node = getQueryNode(element.value, path)!;
  const parent = path.slice(0, -1);
  if (!canAdd(element, parent, node)) return;
  const index = path[path.length - 1]! + 1;
  const copy = JSON.parse(JSON.stringify(node)) as QueryNode;
  const next = insertQueryNode(element.value, parent, index, copy);
  const target = [...parent, index];
  if (!host.commit(next, 'duplicate', target)) return;
  host.announce(
    text('queryBuilderDuplicated', { name: getNodeName(host, path) }),
  );
  void focusNode(element, target, isQueryGroup(copy) ? 'join' : 'field');
}

/** Replaces the node at `path` after a change in one of its controls. */
export function updateNode(
  host: EditingHost,
  path: QueryPath,
  node: QueryNode,
  reason: WarQueryChangeReason = 'edit',
): void {
  host.commit(setQueryNode(host.element.value, path, node), reason, path);
}
