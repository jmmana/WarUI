import { getMemberPathKey } from './pivot-engine.js';
import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridMember, WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { isolateBidi, matchMember } from './pivot-i18n.js';
import type { PivotRowLine } from './pivot-view.js';

/** Executes focusPins for WarPivotGrid. */
export function focusPins(host: PivotGridHost, lines: PivotRowLine[]): PivotRowLine[] {
  let out = lines;
  const fp = host.focusPath;
  if (fp.length) {
    const inside = (p: readonly string[]) => fp.every((k, i) => p[i] === k);
    out = out.filter((l) =>
      l.kind === 'grand'
        ? !!host.drillDown?.focusOriginalContext
        : inside(l.node.path),
    );
  }
  const pins = host.pinning?.enabled ? host.effectivePins() : [];
  if (!pins.length) return out;
  const head: PivotRowLine[] = [];
  for (const p of pins)
    head.push(
      ...out.filter(
        (l) =>
          l.kind !== 'grand' &&
          p.every((k, i) => l.node.path[i] === k) &&
          !head.includes(l),
      ),
    );
  return [...head, ...out.filter((l) => !head.includes(l))];
}

/** Executes isolateMember for WarPivotGrid. */
export function handleIsolateMember(host: PivotGridHost, text: string): string {
  return host.i18n?.bidiIsolation === false ? text : isolateBidi(text);
}

/** Executes matchesMember for WarPivotGrid. */
export function handleMatchesMember(host: PivotGridHost, label: string, query: string): boolean {
  const o = host.i18n;
  return matchMember(label, query, {
    locale: o?.searchLocale ?? host.locale,
    ...(o?.searchSensitivity ? { sensitivity: o.searchSensitivity } : {}),
    ...(o?.matchMode ? { mode: o.matchMode } : {}),
  });
}

/** Executes reorderMember for WarPivotGrid. */
export function handleReorderMember(host: PivotGridHost, axis: 'rows' | 'columns', path: readonly string[], index: number,): boolean {
  const tree = axis === 'rows' ? host.result?.rowTree : host.result?.colTree;
  if (!tree || path.length === 0) return false;
  let parent: PivotAxisNode = tree;
  for (const k of path.slice(0, -1)) {
    const next = parent.children.find((c) => c.key === k);
    if (!next) return false;
    parent = next;
  }
  const keys = parent.children.map((c) => c.key);
  const from = keys.indexOf(path[path.length - 1] as string);
  const field = (axis === 'rows' ? host.rows : host.columns)[path.length - 1];
  if (from < 0 || !field || !host.allowMemberReorder()) return false;
  const to = Math.max(0, Math.min(keys.length - 1, index));
  keys.splice(to, 0, ...keys.splice(from, 1));
  host.setFieldSort(field, { mode: 'custom', customOrder: keys });
  host.emit('member-reordered', { axis, path: [...path], index: to });
  host.a11yCtl.announce(
    host.a11yCtl.t('reordered', {
      name: String(path[path.length - 1]),
      pos: to + 1,
      size: keys.length,
    }),
  );
  return true;
}

/** Executes allowMemberReorder for WarPivotGrid. */
export function handleAllowMemberReorder(host: PivotGridHost): boolean {
  return host.a11y?.allowMemberReorder !== false;
}

/** Executes memberHandle for WarPivotGrid. */
export function handleMemberHandle(host: PivotGridHost, axis: WarPivotGridMemberAxis, path: readonly string[],): WarPivotGridMember | null {
  const root = host.tree(axis);
  let node = root;
  for (const k of path) node = node?.children.find((c) => c.key === k);
  if (!node || !root) return null;
  const open = () => host.isExpanded(axis, path);
  const valid = () => {
    let n = host.tree(axis);
    for (const k of path) n = n?.children.find((c) => c.key === k);
    return !!n;
  };
  const pinned = () =>
    host.pins.some((p) => getMemberPathKey(p) === getMemberPathKey(path));
  const parent = () =>
    path.length > 1 ? host.memberHandle(axis, path.slice(0, -1)) : null;
  const children = () =>
    node.children
      .map((c) => host.memberHandle(axis, [...path, c.key]))
      .filter((m): m is WarPivotGridMember => !!m);
  const handle: WarPivotGridMember = {
    axis,
    path,
    key: getMemberPathKey(path),
    label: node.label,
    level: path.length - 1,
    childCount: node.children.length,
    get isExpanded() {
      return open();
    },
    get isValid() {
      return valid();
    },
    get pinned() {
      return pinned();
    },
    get parent() {
      return parent();
    },
    get children() {
      return children();
    },
    expand: () => host.expandMember(axis, path),
    collapse: () => host.collapseMember(axis, path),
  };
  return handle;
}

/** Executes getMember for WarPivotGrid. */
export function getMember(host: PivotGridHost, pathOrKey: readonly string[] | string, axis?: WarPivotGridMemberAxis,): WarPivotGridMember | null {
  const find = (a: WarPivotGridMemberAxis): WarPivotGridMember | null => {
    if (typeof pathOrKey !== 'string') return host.memberHandle(a, pathOrKey);
    return host.getMembers(a).find((m) => m.key === pathOrKey) ?? null;
  };
  return axis ? find(axis) : (find('rows') ?? find('columns'));
}

/** Executes getMembers for WarPivotGrid. */
export function getMembers(host: PivotGridHost, axis: WarPivotGridMemberAxis): WarPivotGridMember[] {
  const out: WarPivotGridMember[] = [];
  const walk = (n: PivotAxisNode) => {
    for (const c of n.children) {
      const h = host.memberHandle(axis, c.path);
      if (h) out.push(h);
      walk(c);
    }
  };
  const t = host.tree(axis);
  if (t) walk(t);
  return out;
}

/** Executes getVisibleMembers for WarPivotGrid. */
export function getVisibleMembers(host: PivotGridHost, axis: WarPivotGridMemberAxis = 'rows',): (WarPivotGridMember & { pinnedPosition?: boolean })[] {
  const seen = new Set<string>();
  const paths: (readonly string[])[] = [];
  if (axis === 'rows') for (const r of host.drawnRows) paths.push(r.path);
  else for (const c of host.colPaths.values()) paths.push(c.path);
  const out: (WarPivotGridMember & { pinnedPosition?: boolean })[] = [];
  for (const p of paths) {
    const k = getMemberPathKey(p);
    if (!p.length || seen.has(k)) continue;
    seen.add(k);
    const h = host.memberHandle(axis, p);
    if (h) out.push(Object.assign(h, { pinnedPosition: h.pinned }));
  }
  return out;
}

/** Executes scrollToMember for WarPivotGrid. */
export function handleScrollToMember(host: PivotGridHost, path: readonly string[], axis: WarPivotGridMemberAxis = 'rows',): void {
  for (let i = 1; i < path.length; i++)
    if (!host.isExpanded(axis, path.slice(0, i)))
      host.expandMember(axis, path.slice(0, i));
  void host.updateComplete.then(() => {
    const tr = [
      ...(host.shadowRoot?.querySelectorAll('tbody tr') ?? []),
    ].find((x) => (x as HTMLElement).dataset['key'] === getMemberPathKey(path));
    (tr as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest' });
  });
}

/** Executes effectivePins for WarPivotGrid. */
export function handleEffectivePins(host: PivotGridHost): (readonly string[])[] {
  if (
    !host.pins.length &&
    host.pinning?.pinnedMembers?.length &&
    !host.pinsTouched
  )
    return [...host.pinning.pinnedMembers];
  return host.pins;
}

/** Executes pinMember for WarPivotGrid. */
export function handlePinMember(host: PivotGridHost, path: readonly string[]): void {
  host.pins = [
    ...host.effectivePins().filter(
      (p) => getMemberPathKey(p) !== getMemberPathKey(path),
    ),
    path,
  ];
  host.pinsTouched = true;
  host.emit('member-pinned', { path });
  host.requestUpdate();
}

/** Executes unpinMember for WarPivotGrid. */
export function handleUnpinMember(host: PivotGridHost, path: readonly string[]): void {
  host.pins = host.effectivePins().filter(
    (p) => getMemberPathKey(p) !== getMemberPathKey(path),
  );
  host.pinsTouched = true;
  host.emit('member-unpinned', { path });
  host.requestUpdate();
}

/** Executes getPinnedMembers for WarPivotGrid. */
export function getPinnedMembers(host: PivotGridHost): (readonly string[])[] {
  return host.effectivePins().map((p) => [...p]);
}

/** Executes focusMember for WarPivotGrid. */
export function focusMember(host: PivotGridHost, path: readonly string[]): void {
  const previous = host.focusPath;
  host.focusPath = [...path];
  host.emit('focus-change', { previous, next: host.focusPath });
  host.requestUpdate();
}

/** Executes clearFocus for WarPivotGrid. */
export function handleClearFocus(host: PivotGridHost): void {
  host.focusMember([]);
}

/** Executes getFocusPath for WarPivotGrid. */
export function getFocusPath(host: PivotGridHost): readonly string[] {
  return host.focusPath;
}

/** Executes getHierarchyMembers for WarPivotGrid. */
export function getHierarchyMembers(host: PivotGridHost, name: string, path: readonly string[] = []) {
  return host.engine?.getHierarchyMembers(name, path) ?? [];
}
