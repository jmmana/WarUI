/**
 * Checkbox groups: hierarchy, exclusivity, selection limits, mirroring,
 * optimistic rollback and group metrics.
 * Roadmap IDs: CHEC-A05-F02, CHEC-A05-F03, CHEC-A05-F04, CHEC-A05-F05,
 * CHEC-A05-F09, CHEC-A05-F11, CHEC-A06-F07, CHEC-A11-F02, CHEC-A11-F08,
 * CHEC-A11-F11.
 */
import type { WarCheckbox, WarCheckboxMetricsDetail } from '../war-checkbox.js';
import type { CheckboxInternals } from './internals.js';

type H = CheckboxInternals;
const as = (host: WarCheckbox): H => host as unknown as H;
let syncing = false;

const now = (): number =>
  typeof globalThis.performance?.now === 'function'
    ? globalThis.performance.now()
    : Date.now();

const all = (h: H): H[] => {
  const root = h.getRootNode() as ParentNode;
  return root.querySelectorAll
    ? (Array.from(root.querySelectorAll('war-checkbox')) as unknown as H[])
    : [h];
};
const find = (h: H, id: string): H | undefined =>
  id ? all(h).find((member) => member.id === id) : undefined;
const limit = (h: H, key: 'minSelected' | 'maxSelected'): number =>
  h.getGroupMembers().find((member) => member[key] > 0)?.[key] ?? 0;

/** True (and the error is raised) when checking would pass the maximum. */
export function rejectsMaximum(host: WarCheckbox): boolean {
  const h = as(host);
  const maximum = limit(h, 'maxSelected');
  if (!(maximum > 0 && h.selectedCount >= maximum)) return false;
  const message = h.localize.message('checkboxGroupMax', { count: maximum });
  h.error = message;
  h.invalid = true;
  h.groupConstraintError = true;
  h.emit('checkbox-error', { code: 'max-selection', limit: maximum, message });
  return true;
}

export function validateMinimum(host: WarCheckbox): void {
  const h = as(host);
  const minimum = limit(h, 'minSelected');
  if (!minimum) return;
  if (h.selectedCount < minimum) {
    const message = h.localize.message('checkboxGroupMin', { count: minimum });
    h.error = message;
    h.invalid = true;
    h.groupConstraintError = true;
    h.emit('checkbox-error', {
      code: 'min-selection',
      limit: minimum,
      selectedCount: h.selectedCount,
      message,
    });
  } else if (h.groupConstraintError) {
    h.error = '';
    h.invalid = false;
    h.groupConstraintError = false;
  }
}

const snapshot = (members: H[]) =>
  members.map((member) => ({
    member,
    checked: member.checked,
    indeterminate: member.indeterminate,
  }));

/** Remembers the group before an optimistic user change. */
export function capture(host: WarCheckbox): void {
  const h = as(host);
  if (h.optimistic && !h.pendingGroupSnapshot)
    h.pendingGroupSnapshot = snapshot(h.getGroupMembers());
}

/** Starts a group selection; returns what to call when it is done. */
export function begin(
  host: WarCheckbox,
  members: unknown[],
  checked: boolean,
): () => void {
  const h = as(host);
  const startedAt = h.performanceMetrics ? now() : 0;
  if (h.optimistic && !h.pendingGroupSnapshot)
    h.pendingGroupSnapshot = snapshot(members as H[]);
  return () => {
    if (h.performanceMetrics)
      h.emit<WarCheckboxMetricsDetail>('checkbox-metrics', {
        operation: 'selectGroup',
        count: members.length,
        checked,
        durationMs: Math.max(0, now() - startedAt),
      });
  };
}

function applyRelated(h: H, checked: boolean, indeterminate: boolean): void {
  if (h.checked === checked && h.indeterminate === indeterminate) return;
  const detail = h.detail(checked, indeterminate, 'programmatic');
  h.checked = checked;
  h.indeterminate = indeterminate;
  h.emit('change', detail);
  if (h.announceChanges) {
    h.announcement = indeterminate
      ? h.localize.message('checkboxIndeterminate')
      : checked
        ? h.localize.message('checkboxChecked')
        : h.localize.message('checkboxUnchecked');
  }
  if (h.name || h.parentId || h.childIds) h.emitGroupChange();
}

export function rollback(host: WarCheckbox): void {
  const h = as(host);
  const saved = h.pendingGroupSnapshot;
  if (!saved) return;
  h.pendingGroupSnapshot = null;
  syncing = true;
  try {
    for (const entry of saved)
      applyRelated(entry.member, entry.checked, entry.indeterminate);
  } finally {
    syncing = false;
  }
}

/** Clears every other member when an exclusive group has this box checked. */
function clearExclusivePeers(h: H): void {
  if (h.checked && h.getGroupMembers().some((member) => member.exclusive)) {
    for (const member of h.getGroupMembers())
      if (member !== h) member.setState(false, false, 'programmatic');
  }
}

/** Copies the parent state down to every listed descendant once. */
function cascadeDescendants(parent: H, seen: Set<H>): void {
  for (const id of parent.childIds.split(/[ ,]+/).filter(Boolean)) {
    const child = find(parent, id);
    if (!child || seen.has(child)) continue;
    seen.add(child);
    child.setState(parent.checked, false, 'programmatic');
    cascadeDescendants(child, seen);
  }
}

/** Keeps the boxes that mirror this one, or that it mirrors, in step. */
function applyMirrors(h: H): void {
  for (const member of all(h))
    if (
      member !== h &&
      ((h.id && member.mirrorId === h.id) ||
        (h.mirrorId && member.id === h.mirrorId))
    )
      applyRelated(member, h.checked, h.indeterminate);
}

/** Recomputes each ancestor from its children. */
function rollUpAncestors(h: H): void {
  let parent = find(h, h.parentId);
  const ancestors = new Set<H>();
  while (parent && !ancestors.has(parent)) {
    ancestors.add(parent);
    const owner = parent;
    const children = owner.childIds
      .split(/[ ,]+/)
      .filter(Boolean)
      .map((id) => find(owner, id))
      .filter((member): member is H => Boolean(member));
    if (!children.length) break;
    const selected = children.filter(
      (member) => member.checked || member.indeterminate,
    ).length;
    const everyone =
      selected === children.length &&
      children.every((member) => member.checked && !member.indeterminate);
    applyRelated(owner, everyone, selected > 0 && !everyone);
    parent = find(owner, owner.parentId);
  }
}

/** Exclusivity, parent/child cascade, mirrors and ancestor roll-up. */
export function sync(host: WarCheckbox): void {
  const h = as(host);
  if (syncing) return;
  syncing = true;
  try {
    clearExclusivePeers(h);
    if (h.childIds) cascadeDescendants(h, new Set<H>([h]));
    applyMirrors(h);
    rollUpAncestors(h);
  } finally {
    syncing = false;
  }
}
