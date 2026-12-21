import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { getMemberPathKey } from './pivot-engine.js';
import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridInteractionState, WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { renderMenu } from './pivot-interact.js';
import type { WarPivotGridCellTarget } from './pivot-interact.js';

/** Executes wireInteraction for WarPivotGrid. */
export function handleWireInteraction(host: PivotGridHost): void {
  const root = host.shadowRoot;
  if (!root || host.interactionWired) return;
  host.interactionWired = true;
  root.addEventListener('click', (e) =>
    host.onPointer(e as MouseEvent, 'click'),
  );
  root.addEventListener('dblclick', (e) =>
    host.onPointer(e as MouseEvent, 'dblclick'),
  );
  root.addEventListener('contextmenu', (e) =>
    host.onPointer(e as MouseEvent, 'contextmenu'),
  );
  root.addEventListener('pointerover', (e) =>
    host.onHover(e as PointerEvent),
  );
  root.addEventListener('focusin', (e) => host.onFocusTip(e));
  root.addEventListener('keydown', (e) => host.onGridKey(e as KeyboardEvent));
}

/** Executes targetOf for WarPivotGrid. */
export function handleTargetOf(host: PivotGridHost, el: Element | null): WarPivotGridCellTarget | undefined {
  const td = el?.closest('td');
  const tr = el?.closest('tbody tr');
  if (td && tr) {
    const r = host.liOf(tr);
    const c = [...tr.querySelectorAll('td')].indexOf(td);
    const cell = host.drawn[r]?.[c];
    if (!cell) return undefined;
    const total = cell.kind !== 'value';
    return {
      area: total ? 'total' : 'data',
      rowPath: cell.rowPath,
      colPath: cell.colPath,
      measure: host.values[cell.vi]?.id ?? host.values[cell.vi]?.field,
      raw: cell.raw,
      formatted: cell.text,
      row: r,
      col: c,
      kind: cell.kind,
    };
  }
  const th = el?.closest('th');
  if (!th) return undefined;
  if (th.getAttribute('role') === 'rowheader' && tr) {
    const r = host.liOf(tr);
    return {
      area: 'rowHeader',
      rowPath: host.drawnRows[r]?.path ?? [],
      colPath: [],
      row: r,
      formatted: th.textContent?.replace(/[+−]/g, '').trim() ?? '',
    };
  }
  if (th.classList.contains('corner'))
    return { area: 'corner', rowPath: [], colPath: [] };
  const ck = th.dataset['columnKey'];
  const col = ck ? host.colPaths.get(ck) : undefined;
  const label = th.textContent?.replace(/[+−]/g, '').trim() ?? '';
  return {
    area: 'columnHeader',
    rowPath: [],
    colPath: col?.path ?? [],
    formatted: label,
  };
}

/** Executes payload for WarPivotGrid. */
export function handlePayload(host: PivotGridHost, t: WarPivotGridCellTarget, e: Event,): Record<string, unknown> {
  return { ...t, area: t.area, originalEvent: e };
}

type PointerTarget = NonNullable<ReturnType<PivotGridHost['targetOf']>>;

/** Resolves the event name for a pointer gesture on a header or cell. */
function resolvePointerEventName(isHeader: boolean, kind: 'click' | 'dblclick' | 'contextmenu'): string {
  if (kind === 'contextmenu') return 'cell-context-menu';
  if (kind === 'click') return isHeader ? 'header-click' : 'cell-click';
  return isHeader ? 'header-double-click' : 'cell-double-click';
}

/** Opens the context menu and the drill-through for a context click. */
function handleContextPointer(host: PivotGridHost, t: PointerTarget, e: MouseEvent, isAllowed: boolean): void {
  if (host.contextMenu?.enabled) {
    e.preventDefault();
    if (
      t.row !== undefined &&
      t.col !== undefined &&
      !host.isSelected(t.row, t.col)
    )
      host.selectCell(t.row, t.col, false, false);
    host.openContextMenu(t, e.clientX, e.clientY);
  }
  if (
    host.drillThroughOptions?.enabled &&
    host.drillThroughOptions.trigger === 'contextmenu' &&
    isAllowed
  )
    void host.drillThrough(t);
}

/** Selects the clicked cell or header member and closes the context menu. */
function handleClickSelection(host: PivotGridHost, t: PointerTarget, e: MouseEvent, isHeader: boolean): void {
  if (
    t.row !== undefined &&
    t.col !== undefined &&
    (host.selection?.mode ?? 'none') !== 'none'
  )
    host.selectCell(t.row, t.col, e.shiftKey, e.ctrlKey || e.metaKey);
  else if (isHeader && host.selection?.headerSelection && t.area !== 'corner')
    host.selectMember(
      t.area === 'rowHeader' ? 'rows' : 'columns',
      t.area === 'rowHeader' ? t.rowPath : t.colPath,
      { additive: e.ctrlKey || e.metaKey },
    );
  host.closeContextMenu();
}

/** Runs drill-through or drill-down when the gesture matches the trigger. */
function applyDrillTrigger(host: PivotGridHost, t: PointerTarget, kind: string, isAllowed: boolean, isHeader: boolean): void {
  const trig = host.drillThroughOptions?.trigger ?? 'dblclick';
  if (
    host.drillThroughOptions?.enabled &&
    isAllowed &&
    trig === kind &&
    (t.area === 'data' || t.area === 'total')
  )
    void host.drillThrough(t);
  if (
    kind === 'dblclick' &&
    isHeader &&
    isAllowed &&
    host.drillDown?.enabled !== false &&
    t.area !== 'corner'
  ) {
    const axis = t.area === 'rowHeader' ? 'rows' : 'columns';
    const path = t.area === 'rowHeader' ? t.rowPath : t.colPath;
    if (path.length) host.toggleMember(axis, path);
  }
}

/** Executes onPointer for WarPivotGrid. */
export function handlePointer(host: PivotGridHost, e: MouseEvent, kind: 'click' | 'dblclick' | 'contextmenu',): void {
  const t = host.targetOf(e.target as Element);
  if (!t) return;
  const header =
    t.area === 'rowHeader' ||
    t.area === 'columnHeader' ||
    t.area === 'corner';
  const name = resolvePointerEventName(header, kind);
  if (kind === 'click' && (e.target as Element).closest('.toggle')) return;
  const go = host.emit(name, host.payload(t, e), { cancelable: true });
  if (kind === 'contextmenu') {
    handleContextPointer(host, t, e, go);
    return;
  }
  if (kind === 'click') handleClickSelection(host, t, e, header);
  applyDrillTrigger(host, t, kind, go, header);
}

/** Executes onHover for WarPivotGrid. */
export function handleHover(host: PivotGridHost, e: PointerEvent): void {
  const t = host.targetOf(e.target as Element);
  const el = (e.target as Element).closest('td,th');
  if (el === host.hoverTarget) return;
  const now = Date.now();
  if (now - host.lastHover < host.hoverThrottleMs && host.hoverTarget) return;
  host.lastHover = now;
  if (host.hoverTarget) {
    const prev = host.targetOf(host.hoverTarget);
    if (prev) host.emit('cell-pointer-leave', host.payload(prev, e));
  }
  host.hoverTarget = el;
  if (t) {
    host.emit('cell-pointer-enter', host.payload(t, e));
    host.showTip(t, e.clientX, e.clientY);
  } else host.hideTip();
}

/** Executes getInteractionState for WarPivotGrid. */
export function getInteractionState(host: PivotGridHost): WarPivotGridInteractionState {
  const list = (axis: WarPivotGridMemberAxis, open: boolean) => {
    const out: (readonly string[])[] = [];
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children) {
        const o = host.overrides[axis].get(getMemberPathKey(c.path));
        if (o === open) out.push(c.path);
        walk(c);
      }
    };
    const t = host.tree(axis);
    if (t) walk(t);
    return out;
  };
  const a = host.getActiveCell();
  return {
    version: 1,
    expandedRows: list('rows', true),
    collapsedRows: list('rows', false),
    expandedColumns: list('columns', true),
    collapsedColumns: list('columns', false),
    ...(a ? { active: { rowPath: a.rowPath, colPath: a.colPath } } : {}),
    pinned: host.getPinnedMembers(),
    focusPath: host.focusPath,
  };
}

/** Executes setInteractionState for WarPivotGrid. */
export function setInteractionState(host: PivotGridHost, state: unknown): { ok: boolean; ignored: (readonly string[])[]; } {
  const s = state as Partial<WarPivotGridInteractionState> | undefined;
  const ignored: (readonly string[])[] = [];
  if (!s || s.version !== 1) return { ok: false, ignored };
  const apply = (
    axis: WarPivotGridMemberAxis,
    paths: readonly (readonly string[])[] | undefined,
    open: boolean,
  ) => {
    for (const p of paths ?? []) {
      if (host.memberHandle(axis, p))
        host.overrides[axis].set(getMemberPathKey(p), open);
      else ignored.push(p);
    }
  };
  apply('rows', s.expandedRows, true);
  apply('rows', s.collapsedRows, false);
  apply('columns', s.expandedColumns, true);
  apply('columns', s.collapsedColumns, false);
  host.pins = (s.pinned ?? []).filter((p) =>
    host.memberHandle('rows', p) ? true : (ignored.push(p), false),
  );
  host.pinsTouched = true;
  host.focusPath = s.focusPath ?? [];
  host.requestUpdate();
  return { ok: true, ignored };
}

/** Executes syncInteractionState for WarPivotGrid. */
export function syncInteractionState(host: PivotGridHost): void {
  if (!host.hasUpdated) return;
  const sig = JSON.stringify(host.getInteractionState());
  if (sig === host.stateSigI) return;
  const first = host.stateSigI === '';
  host.stateSigI = sig;
  if (first) return;
  clearTimeout(host.stateTimerI);
  host.stateTimerI = setTimeout(() => {
    if (!host.isConnected) return;
    const st = host.getInteractionState();
    host.emit('interaction-state-change', { state: st });
    const sync = host.stateSync;
    if (sync?.mode === 'storage' && sync.adapter)
      void sync.adapter.setItem(
        sync.key ?? 'war-pivot-grid:interaction',
        JSON.stringify(st),
      );
  }, 50);
}

/** Executes renderInteractionOverlays for WarPivotGrid. */
export function renderInteractionOverlays(host: PivotGridHost): TemplateResult {
  return html`${host.renderFeature('breadcrumb', host.focusPath)}${host.renderSummary()}${host.drill ? host.renderDrill() : nothing}${
    host.menu
      ? renderMenu(
          host.menu,
          (i) => host.pickMenuItem(i),
          (path) => {
            if (host.menu) host.menu = { ...host.menu, open: path };
            host.requestUpdate();
          },
          () => host.closeContextMenu(),
        )
      : nothing
  }${host.renderFeature('tooltip')}`;
}
