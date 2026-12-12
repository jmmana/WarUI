import type { TreeTemplateContext } from './tree-intl.js';
import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import {
  nodeState,
  type TreeExpandSource,
  type TreeLoadState,
  type TreeNode,
  type TreeRow,
} from './tree-model.js';

export interface TreeToggleContext extends Partial<TreeTemplateContext> {
  readonly row: unknown;
  readonly level: number;
  readonly expanded: boolean;
  readonly loading: boolean;
  readonly error: boolean;
  toggle(): void;
}
export type TreeToggleIcon =
  string | ((context: TreeToggleContext) => TemplateResult | string | Node);
export interface TreeBulkResult {
  truncated?: boolean;
  cancelled?: boolean;
  loaded: number;
  failed: number;
}
export interface TreeStorageAdapter {
  load(): unknown;
  save(state: unknown): unknown;
}

/** Properties the expansion controller adds to the element. */
export interface TreeExpansionProps {
  expandTrigger?: 'icon' | 'rowClick' | 'rowDoubleClick';
  subtreeToggleModifier?: 'alt' | 'shift' | 'ctrl' | 'meta';
  treeKeyBindings?: Record<string, string | string[]>;
  indentGuides?: boolean;
  indentGuideHighlight?: boolean;
  connectorLines?: boolean;
  connectorStyle?: 'solid' | 'dashed';
  toggleIcons?: {
    expanded?: TreeToggleIcon;
    collapsed?: TreeToggleIcon;
    loading?: TreeToggleIcon;
  };
  toggleTemplate?: (context: TreeToggleContext) => TemplateResult | string;
  toggleRotate?: boolean;
  treeColumnFallback?: 'firstVisible' | 'none';
  leafToggleSpacer?: boolean;
  levelClassPrefix?: string;
  loadingRowTemplate?: (node: TreeNode) => TemplateResult | string;
  errorRowTemplate?: (node: TreeNode, retry: () => void) => TemplateResult;
  skeletonRows?: number;
  autoRetry?: boolean | { maxAttempts?: number; backoffMs?: number };
  expansionPersistence?: {
    key: string;
    storage?: 'local' | 'session';
    adapter?: TreeStorageAdapter;
    restoreLazy?: boolean;
  };
  expandAnimation?: {
    duration?: number;
    easing?: string;
    maxAnimatedRows?: number;
  };
  respectReducedMotion?: boolean;
  focusMode?: 'row' | 'cell';
}

const DEFAULT_KEYS: Record<string, string[]> = {
  expandSubtree: ['Shift+ArrowRight', '*'],
  collapseSubtree: ['Shift+ArrowLeft'],
};
const INTERACTIVE =
  'a, button, input, select, textarea, label, [contenteditable], [data-interactive]';

const press = (event: KeyboardEvent): string => {
  const mods = [
    event.ctrlKey && 'Ctrl',
    event.altKey && 'Alt',
    event.metaKey && 'Meta',
    event.shiftKey && event.key.length > 1 && 'Shift',
  ].filter(Boolean);
  return [...mods, event.key].join('+');
};

/** Expansion behaviour of the grid: pointer, keyboard, bulk, reveal, state. */
export class TreeExpansion {
  static properties: PropertyDeclarations = {
    expandTrigger: { attribute: 'expand-trigger' },
    subtreeToggleModifier: { attribute: 'subtree-toggle-modifier' },
    treeKeyBindings: { attribute: false },
    indentGuides: { attribute: 'indent-guides', type: Boolean },
    indentGuideHighlight: {
      attribute: 'indent-guide-highlight',
      type: Boolean,
    },
    connectorLines: { attribute: 'connector-lines', type: Boolean },
    connectorStyle: { attribute: 'connector-style' },
    toggleIcons: { attribute: false },
    toggleTemplate: { attribute: false },
    toggleRotate: { attribute: 'toggle-rotate', type: Boolean },
    treeColumnFallback: { attribute: 'tree-column-fallback' },
    leafToggleSpacer: { attribute: 'leaf-toggle-spacer', type: Boolean },
    levelClassPrefix: { attribute: 'level-class-prefix' },
    loadingRowTemplate: { attribute: false },
    errorRowTemplate: { attribute: false },
    skeletonRows: { attribute: 'skeleton-rows', type: Number },
    autoRetry: { attribute: false },
    expansionPersistence: { attribute: false },
    expandAnimation: { attribute: false },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      type: Boolean,
    },
    focusMode: { attribute: 'focus-mode' },
  };

  private focusId: string | undefined;
  private focusChain: string[] = [];
  focusField: string | undefined;
  private rows: TreeRow[] = [];
  private previousKeys = new Set<string>();
  private enter = new Set<string>();
  private animateNext = false;
  private enterTimer: ReturnType<typeof setTimeout> | undefined;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private persistWarned = false;
  private persistStarted = false;
  private pendingLazy = new Set<string>();
  private revealToken = 0;
  private revealReject: ((e: unknown) => void) | undefined;
  private highlighted: string | undefined;
  private bulk: { cancelled: boolean; inflight: Set<string> } | undefined;
  private listeners: [string, EventListener][] = [];
  hadFocus = false;

  constructor(private readonly grid: WarTreeGrid) {
    Object.assign(grid, {
      expandTrigger: 'icon',
      subtreeToggleModifier: 'alt',
      treeColumnFallback: 'firstVisible',
      leafToggleSpacer: true,
      levelClassPrefix: 'war-tree-level-',
      respectReducedMotion: true,
      focusMode: 'row',
      connectorStyle: 'solid',
      skeletonRows: 0,
    });
    const on = (name: string, fn: EventListener) => {
      grid.addEventListener(name, fn);
      this.listeners.push([name, fn]);
    };
    on('war-expansion-state-change', () => this.scheduleSave());
    on('war-row-expand', () => (this.animateNext = true));
    on('war-children-loaded', () => this.restorePendingLazy());
    on('war-expansion-state-change', (e) => {
      const d = (e as CustomEvent<{ reason: string }>).detail;
      if (['expandAll', 'subtree', 'expand'].includes(d.reason))
        this.animateNext = true;
    });
  }

  // ------------------------------------------------------------ properties

  sync(changed: PropertyValues): void {
    const grid = this.grid;
    const o = grid.model.opt;
    if (grid.autoRetry && !o.childLoadRetry) {
      const a = typeof grid.autoRetry === 'object' ? grid.autoRetry : {};
      o.childLoadRetry = {
        count: (a.maxAttempts ?? 3) - 1,
        baseMs: a.backoffMs ?? 500,
        backoff: 'exponential',
      };
    }
    if (!this.persistStarted && grid.expansionPersistence) {
      this.persistStarted = true;
      this.loadPersisted();
    }
    void changed;
  }

  dispose(): void {
    clearTimeout(this.saveTimer);
    clearTimeout(this.enterTimer);
    if (this.bulk) this.bulk.cancelled = true;
    for (const [name, fn] of this.listeners)
      this.grid.removeEventListener(name, fn);
    this.listeners = [];
  }

  /** The column that draws indentation and the toggle. */
  treeField(
    shown: readonly string[],
    all: readonly string[],
    wanted?: string,
  ): string {
    if (!wanted || !all.includes(wanted)) return shown[0] ?? '';
    if (shown.includes(wanted)) return wanted;
    if (this.grid.treeColumnFallback === 'none') {
      if (!this.warnedHidden) {
        this.warnedHidden = true;
        devWarn(
          'war-tree-grid',
          `tree column "${wanted}" is hidden; no tree is drawn.`,
          true,
        );
      }
      return '';
    }
    return shown[0] ?? '';
  }
  private warnedHidden = false;

  // ----------------------------------------------------------- persistence

  private adapter(): TreeStorageAdapter | undefined {
    const p = this.grid.expansionPersistence;
    if (!p) return undefined;
    if (p.adapter) return p.adapter;
    const kind = p.storage ?? 'local';
    try {
      const store = kind === 'session' ? sessionStorage : localStorage;
      return {
        load: () => JSON.parse(store.getItem(p.key) ?? 'null') as unknown,
        save: (state) => store.setItem(p.key, JSON.stringify(state)),
      };
    } catch {
      this.warnPersist('storage is unavailable');
      return undefined;
    }
  }

  private warnPersist(why: string): void {
    if (this.persistWarned) return;
    this.persistWarned = true;
    devWarn('war-tree-grid', `expansion persistence: ${why}.`, true);
  }

  private loadPersisted(): void {
    const adapter = this.adapter();
    if (!adapter) return;
    try {
      const value = adapter.load();
      if (value && typeof (value as Promise<unknown>).then === 'function') {
        void (value as Promise<unknown>).then(
          (state) => this.applyPersisted(state),
          () => this.warnPersist('load failed'),
        );
      } else this.persistedNow(value);
    } catch {
      this.warnPersist('load failed');
    }
  }

  private persistedNow(state: unknown): void {
    const ids = (state as { expanded?: unknown } | null)?.expanded;
    if (Array.isArray(ids))
      this.grid.model.opt.persistedExpanded = ids.map(String);
  }

  private applyPersisted(state: unknown): void {
    const ids = (state as { expanded?: unknown } | null)?.expanded;
    if (Array.isArray(ids))
      this.setState({ expanded: ids.map(String) }, 'restore');
  }

  private scheduleSave(): void {
    if (!this.grid.expansionPersistence) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try {
        const result = this.adapter()?.save(this.grid.getExpansionState());
        if (result && typeof (result as Promise<unknown>).catch === 'function')
          (result as Promise<unknown>).catch(() =>
            this.warnPersist('save failed'),
          );
      } catch {
        this.warnPersist('save failed');
      }
    }, 250);
  }

  clearPersisted(): void {
    const p = this.grid.expansionPersistence;
    if (!p) return;
    try {
      if (p.adapter) void p.adapter.save(null);
      else
        (p.storage === 'session' ? sessionStorage : localStorage).removeItem(
          p.key,
        );
    } catch {
      this.warnPersist('clear failed');
    }
  }

  /** Applies a saved state in one batch (reason `restore`). */
  setState(
    state: { expanded?: readonly string[] },
    reason = 'restore',
  ): { applied: string[]; ignored: string[] } {
    const model = this.grid.model;
    const applied: string[] = [];
    const ignored: string[] = [];
    for (const id of state.expanded ?? []) {
      const node = model.getNode(id);
      if (node && !model.isLeafNode(node)) applied.push(id);
      else ignored.push(id);
    }
    for (const id of ignored)
      if (this.grid.expansionPersistence?.restoreLazy) this.pendingLazy.add(id);
    const now = new Set(applied);
    const collapsed = [...model.expanded].filter((id) => !now.has(id));
    for (const id of collapsed) model.expanded.delete(id);
    for (const id of applied) model.expanded.add(id);
    for (const id of applied) {
      const node = model.getNode(id);
      if (node && model.isLazy(node)) void model.loadNode(node);
    }
    model.host.emit('expansion-state-change', {
      reason,
      expanded: applied,
      collapsed,
      ignored,
    });
    model.host.changed();
    return { applied, ignored };
  }

  private restorePendingLazy(): void {
    if (!this.pendingLazy.size) return;
    const model = this.grid.model;
    const ready = [...this.pendingLazy].filter((id) => model.getNode(id));
    for (const id of ready) {
      this.pendingLazy.delete(id);
      const node = model.getNode(id)!;
      if (!model.isLeafNode(node)) model.expanded.add(id);
    }
    if (ready.length) model.host.changed();
  }

  // --------------------------------------------------------------- render

  rendered(rows: TreeRow[]): void {
    const keys = new Set(rows.map((r) => r.key));
    if (this.animateNext) {
      this.animateNext = false;
      const inserted = rows.filter((r) => !this.previousKeys.has(r.key));
      const a = this.grid.expandAnimation;
      if (
        a &&
        !this.reducedMotion() &&
        inserted.length > 0 &&
        inserted.length <= (a.maxAnimatedRows ?? 100) &&
        this.previousKeys.size
      ) {
        this.enter = new Set(inserted.map((r) => r.key));
        clearTimeout(this.enterTimer);
        this.enterTimer = setTimeout(() => {
          this.enter = new Set();
          this.grid.requestUpdate();
        }, a.duration ?? 200);
      }
    }
    this.previousKeys = keys;
    this.rows = rows;
    if (this.focusId && !keys.has(this.focusId)) {
      // The focused row went away: the configured strategy picks the next one.
      const next =
        this.grid.a11y.recover(this.focusId, rows, this.focusChain) ??
        this.focusChain.find((id) => keys.has(id));
      this.focusId = next ?? rows.find((r) => r.kind === 'node')?.key;
      if (this.hadFocus && this.focusId) this.focusRow(this.focusId);
    } else if (!this.focusId)
      this.focusId = rows.find((r) => r.kind === 'node')?.key;
    this.grid.a11y.noteRows(rows);
  }

  focusedId(): string | undefined {
    return this.focusId;
  }
  tabIndexFor(id: string): number {
    return id === this.focusId && this.grid.a11y.focusMode() !== 'cell'
      ? 0
      : -1;
  }
  cellTabIndex(id: string, field: string): number {
    if (this.grid.a11y.focusMode() !== 'cell') return -1;
    return id === this.focusId &&
      field === (this.focusField ?? this.grid.treeField)
      ? 0
      : -1;
  }
  isEntering(key: string): boolean {
    return this.enter.has(key);
  }
  isRevealed(key: string): boolean {
    return this.highlighted === key;
  }

  icon(
    source: TreeToggleIcon | undefined,
    ctx: TreeToggleContext,
  ): unknown {
    if (!source) return undefined;
    if (typeof source === 'function') return source(ctx);
    if (source.trimStart().startsWith('<')) return this.safeSvg(source);
    const Icon = globalThis.customElements.get('war-icon');
    return Icon
      ? Object.assign(document.createElement('war-icon'), { name: source })
      : html`<span
          class="icon-name"
          data-icon=${source}
          aria-hidden="true"
        ></span>`;
  }

  safeSvg(markup: string): Node | undefined {
    const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
    const root = doc.documentElement as Element | null;
    if (!root || root.localName !== 'svg' || doc.querySelector('parsererror'))
      return undefined;
    for (const el of [...root.querySelectorAll('*'), root]) {
      if (/^(script|foreignobject|iframe|object|embed)$/i.test(el.localName))
        el.remove();
      else
        for (const attr of [...el.attributes])
          if (/^on/i.test(attr.name) || /^\s*javascript:/i.test(attr.value))
            el.removeAttribute(attr.name);
    }
    root.setAttribute('aria-hidden', 'true');
    return document.importNode(root, true);
  }

  renderToggle(
    node: TreeNode,
    expandable: boolean,
    open: boolean,
    load: TreeLoadState,
  ): TemplateResult {
    const grid = this.grid;
    if (!expandable)
      return grid.leafToggleSpacer === false
        ? html`${nothing}`
        : html`<span class="toggle spacer" aria-hidden="true"></span>`;
    const ctx: TreeToggleContext = {
      row: node.row,
      level: node.level,
      expanded: open,
      loading: load === 'loading',
      error: load === 'error',
      toggle: () => this.toggle(node.id, 'pointer'),
      ...grid.intl.templateContext(),
    };
    const icons = grid.toggleIcons ?? {};
    let content: unknown;
    const named = grid.intl.icon(
      ctx.loading ? 'loading' : open ? 'collapse' : 'expand',
      ctx,
    );
    if (grid.toggleTemplate) content = grid.toggleTemplate(ctx);
    else if (named !== undefined) content = named;
    else if (ctx.loading && icons.loading)
      content = this.icon(icons.loading, ctx);
    else if (open && icons.expanded) content = this.icon(icons.expanded, ctx);
    else if (!open && icons.collapsed)
      content = this.icon(icons.collapsed, ctx);
    else if (ctx.loading) content = html`<span class="spin"></span>`;
    else
      content = html`<span
        class="chev"
        data-open=${open ? 'true' : nothing}
      ></span>`;
    return html`<span
      class="toggle ${grid.toggleRotate ? 'rotate' : ''} ${open ? 'open' : ''}"
      part="toggle"
      data-no-mirror=${grid.mirrorToggleIcons === false ? '' : nothing}
      data-toggle
      aria-hidden="true"
      >${content}</span
    >`;
  }

  /** Guides or connectors that sit before the toggle of one row. */
  renderLead(row: TreeRow): TemplateResult | typeof nothing {
    const grid = this.grid;
    if (row.level < 2 || (!grid.connectorLines && !grid.indentGuides))
      return nothing;
    const chain: TreeNode[] = [];
    for (let n: TreeNode | undefined = row.node; n; n = nodeState(n).parent)
      chain.unshift(n);
    const later = (n: TreeNode) => {
      const parent = nodeState(n).parent;
      const siblings = parent ? nodeState(parent).children : grid.model.roots;
      return siblings.indexOf(n) < siblings.length - 1;
    };
    const columns = row.level - 1;
    if (grid.connectorLines) {
      return html`${Array.from({ length: columns }, (_, j) => {
        const owner = chain[j + 1]!;
        const kind =
          j === columns - 1
            ? later(owner)
              ? 'tee'
              : 'elbow'
            : later(owner)
              ? 'pass'
              : 'blank';
        return html`<span
          class="conn ${kind} ${
            grid.connectorStyle === 'dashed' ? 'dashed' : ''
          }"
          data-connector=${kind}
          aria-hidden="true"
        ></span>`;
      })}`;
    }
    const active =
      grid.indentGuideHighlight && this.focusId
        ? grid.model.getNode(this.focusId)
        : undefined;
    const activeParent = active ? nodeState(active).parent : undefined;
    const activeColumn = activeParent ? activeParent.level : -1;
    const underActive = !!activeParent && chain.includes(activeParent);
    return html`${Array.from(
      { length: columns },
      (_, j) =>
        html`<span
          class="guide"
          data-guide=${j}
          data-active=${underActive && j === activeColumn ? 'true' : nothing}
          aria-hidden="true"
        ></span>`,
    )}`;
  }

  // ----------------------------------------------------------- pointer

  private rowOf(event: Event): HTMLElement | null {
    return (
      (event.target as HTMLElement).closest?.<HTMLElement>('.row[data-key]') ??
      null
    );
  }

  setFocus(id: string | undefined, field?: string): void {
    this.focusId = id;
    this.hadFocus = true;
    if (field) this.focusField = field;
    this.focusChain = id
      ? this.grid.model
          .getAncestors(id)
          .map((n) => n.id)
          .reverse()
      : [];
  }

  onClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row) return;
    const id = row.dataset['key']!;
    this.setFocus(id);
    if (!this.grid.model.getNode(id)) return;
    if (target.closest('[data-toggle]')) {
      this.pointerToggle(id, event);
      return;
    }
    if (target.closest(INTERACTIVE)) return;
    if (this.grid.expandTrigger === 'rowClick') this.pointerToggle(id, event);
  };

  private pointerToggle(id: string, event: MouseEvent): void {
    const mod = this.grid.subtreeToggleModifier ?? 'alt';
    const hit = {
      alt: event.altKey,
      shift: event.shiftKey,
      ctrl: event.ctrlKey,
      meta: event.metaKey,
    }[mod];
    if (hit) {
      if (this.grid.model.isExpanded(id)) this.collapseSubtree(id);
      else this.expandSubtree(id);
    } else this.toggle(id, 'pointer');
  }

  onDblClick = (event: MouseEvent): void => {
    if (this.grid.expandTrigger !== 'rowDoubleClick') return;
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row || target.closest(`${INTERACTIVE}, [data-editable]`)) return;
    this.toggle(row.dataset['key']!, 'pointer');
  };

  onFocusIn = (event: FocusEvent): void => {
    const row = this.rowOf(event);
    if (!row) return;
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    this.setFocus(row.dataset['key'], cell?.dataset['field']);
    if (this.grid.indentGuideHighlight) this.grid.requestUpdate();
  };

  toggle(id: string, source: TreeExpandSource): void {
    void this.grid.model.setExpanded(
      id,
      !this.grid.model.isExpanded(id),
      source,
    );
  }

  // ---------------------------------------------------------- keyboard

  private bound(action: string): string[] {
    const custom = this.grid.treeKeyBindings?.[action];
    if (custom !== undefined) return Array.isArray(custom) ? custom : [custom];
    return DEFAULT_KEYS[action] ?? [];
  }

  onKeydown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row) return;
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    const onRow = target === row;
    const onCell = !!cell && target === cell;
    if (!onRow && !onCell) return;
    const id = row.dataset['key']!;
    const model = this.grid.model;
    const node = model.getNode(id);
    const index = this.rows.findIndex((r) => r.key === id);
    const combo = press(event);
    if (node) {
      if (this.bound('expandSubtree').includes(combo)) {
        event.preventDefault();
        this.expandSubtree(id);
        return;
      }
      if (this.bound('collapseSubtree').includes(combo)) {
        event.preventDefault();
        this.collapseSubtree(id);
        return;
      }
    }
    const field = cell?.dataset['field'];
    const move = (to: TreeRow | undefined) => {
      if (!to) return;
      event.preventDefault();
      this.focusRow(to.key, onCell ? field : undefined);
    };
    switch (event.key) {
      case 'ArrowDown':
        move(this.rows[index + 1]);
        return;
      case 'ArrowUp':
        move(this.rows[index - 1]);
        return;
      case 'Home':
        move(this.rows[0]);
        return;
      case 'End':
        move(this.rows[this.rows.length - 1]);
        return;
      default:
    }
    const rtl = this.grid.a11y.isRtl();
    const forward = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const backward = event.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    if (!forward && !backward) return;
    if (onCell && field !== this.grid.treeField) {
      const fields = this.grid.fieldsInOrder();
      const next = fields[fields.indexOf(field!) + (forward ? 1 : -1)];
      if (next !== undefined) {
        event.preventDefault();
        this.focusRow(id, next);
      }
      return;
    }
    if (!node) return;
    const expandable = model.isExpandable(node);
    if (forward && expandable) {
      event.preventDefault();
      if (!model.isExpanded(id)) void model.setExpanded(id, true, 'keyboard');
      else move(this.rows[index + 1]);
    } else if (backward) {
      if (expandable && model.isExpanded(id)) {
        event.preventDefault();
        void model.setExpanded(id, false, 'keyboard');
      } else if (nodeState(node).parent) {
        event.preventDefault();
        this.focusRow(nodeState(node).parent!.id, onCell ? field : undefined);
      }
    }
  };

  focusRow(key: string, field?: string): void {
    this.setFocus(key, field);
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      const row = this.grid.shadowRoot?.querySelector<HTMLElement>(
        `.row[data-key="${CSS.escape(key)}"]`,
      );
      const cell =
        this.grid.a11y.focusMode() === 'cell'
          ? row?.querySelector<HTMLElement>(
              `.cell[data-field="${CSS.escape(this.focusField ?? '')}"]`,
            )
          : null;
      (cell ?? row)?.focus();
    });
  }

  // --------------------------------------------------------- bulk / subtree

  private parentsOf(start: TreeNode | undefined, maxDepth: number): string[] {
    const model = this.grid.model;
    const ids: string[] = [];
    const base = start?.level ?? 0;
    const visit = (n: TreeNode): boolean => {
      // A start node counts as depth 0 (a whole-tree call as depth 1).
      if (
        n.level - base < maxDepth + (start ? 1 : 0) &&
        !model.isLeafNode(n) &&
        !model.isLazy(n)
      )
        ids.push(n.id);
      return true;
    };
    if (start) model.walkSubtree(start, visit);
    else model.forEachNode((n) => void visit(n));
    return ids;
  }

  expandSubtree(id: string, options: { maxDepth?: number } = {}): string[] {
    const node = this.grid.model.getNode(id);
    if (!node) return [];
    return this.grid.model.setMany(
      'subtree',
      true,
      this.parentsOf(node, options.maxDepth ?? Infinity),
    );
  }

  collapseSubtree(id: string): string[] {
    const model = this.grid.model;
    const node = model.getNode(id);
    if (!node) return [];
    const ids: string[] = [];
    model.walkSubtree(node, (n) => void ids.push(n.id));
    return model.setMany('subtree', false, ids);
  }

  async expandAll(
    options: {
      maxDepth?: number;
      loadLazy?: boolean;
      concurrency?: number;
      maxNodes?: number;
    } = {},
  ): Promise<TreeBulkResult> {
    const model = this.grid.model;
    const ids = this.parentsOf(undefined, options.maxDepth ?? Infinity);
    if (this.grid.emitPerRowEvents)
      for (const id of ids) await model.setExpanded(id, true, 'api');
    else model.setMany('expandAll', true, ids);
    if (!options.loadLazy || !model.opt.loadChildren)
      return { loaded: 0, failed: 0 };
    return this.expandLazy(options);
  }

  private async expandLazy(options: {
    maxDepth?: number;
    concurrency?: number;
    maxNodes?: number;
  }): Promise<TreeBulkResult> {
    const model = this.grid.model;
    const limit = options.concurrency ?? 4;
    const max = options.maxNodes ?? Infinity;
    const state = { cancelled: false, inflight: new Set<string>() };
    this.bulk = state;
    let loaded = 0;
    let failed = 0;
    let total = 0;
    let truncated = false;
    const depth = options.maxDepth ?? Infinity;
    const pick = (): TreeNode[] =>
      model.findNodes(
        (n) =>
          model.isLazy(n) &&
          !model.isLeafNode(n) &&
          n.level < depth &&
          !state.inflight.has(n.id) &&
          nodeState(n).loadState === 'idle',
      );
    const progress = () =>
      this.grid.dispatchEvent(
        new CustomEvent('war-bulk-expand-progress', {
          detail: { loaded, total, failed },
        }),
      );
    const running = new Set<Promise<void>>();
    while (!state.cancelled) {
      const next = pick();
      while (
        next.length &&
        running.size < limit &&
        loaded + running.size < max
      ) {
        const node = next.shift()!;
        state.inflight.add(node.id);
        total++;
        const p: Promise<void> = model
          .loadNode(node)
          .then(() => {
            if (nodeState(node).loadState === 'error') failed++;
            else if (nodeState(node).loadState === 'loaded') {
              loaded++;
              if (!model.isLeafNode(node)) model.expanded.add(node.id);
            }
            progress();
          })
          .finally(() => {
            running.delete(p);
            state.inflight.delete(node.id);
          });
        running.add(p);
      }
      if (!running.size) break;
      await Promise.race(running);
      if (loaded >= max && pick().length) {
        truncated = true;
        break;
      }
    }
    await Promise.all(running);
    this.bulk = undefined;
    model.host.emit('expansion-state-change', {
      reason: 'expandAll',
      expanded: [],
      collapsed: [],
      ids: [],
    });
    model.host.changed();
    return {
      loaded,
      failed,
      ...(state.cancelled ? { cancelled: true } : {}),
      ...(truncated ? { truncated: true } : {}),
    };
  }

  cancelBulkExpand(): void {
    const b = this.bulk;
    if (!b) return;
    b.cancelled = true;
    for (const id of b.inflight) {
      const n = this.grid.model.getNode(id);
      if (n) this.grid.model.abortLoad(n, 'superseded');
    }
  }

  collapseAll(): string[] {
    const model = this.grid.model;
    const ids = [...model.expanded];
    model.expanded.clear();
    model.host.emit('expansion-state-change', {
      reason: 'collapseAll',
      expanded: [],
      collapsed: ids,
      ids,
    });
    model.host.changed();
    return ids;
  }

  // ---------------------------------------------------------------- reveal

  async revealRow(
    id: string,
    options: {
      collapseOthers?: boolean;
      focus?: boolean;
      highlight?: boolean;
    } = {},
  ): Promise<void> {
    const grid = this.grid;
    const model = grid.model;
    this.revealReject?.({ code: 'CANCELLED' });
    const token = ++this.revealToken;
    const cancelled = new Promise<never>(
      (_, reject) => (this.revealReject = reject),
    );
    const fail = (code: string) => Object.assign(new Error(code), { code });
    const work = async () => {
      let node = model.getNode(id);
      if (!node && grid.resolveAncestorPath) {
        let chain: readonly string[];
        try {
          chain = await grid.resolveAncestorPath(id);
        } catch {
          throw fail('NOT_FOUND');
        }
        for (const ancestor of chain) {
          if (token !== this.revealToken) return;
          const a = model.getNode(ancestor);
          if (!a) throw fail('NOT_FOUND');
          if (model.isLazy(a)) {
            await model.loadNode(a);
            if (nodeState(a).loadState === 'error') throw fail('LOAD_FAILED');
          }
          await model.setExpanded(ancestor, true, 'reveal');
        }
        node = model.getNode(id);
      }
      if (!node) throw fail('NOT_FOUND');
      const ancestors = model.getAncestors(id);
      if (options.collapseOthers) {
        const keep = new Set(ancestors.map((a) => a.id));
        for (const open of [...model.expanded])
          if (!keep.has(open)) model.expanded.delete(open);
      }
      for (const a of ancestors) await model.setExpanded(a.id, true, 'reveal');
      await grid.updateComplete;
      grid.scrollToKey(id);
      await grid.updateComplete;
      if (options.focus !== false) this.focusRow(id);
      if (options.highlight !== false) {
        this.highlighted = id;
        grid.requestUpdate();
        setTimeout(() => {
          if (this.highlighted === id) {
            this.highlighted = undefined;
            grid.requestUpdate();
          }
        }, 1500);
      }
      await grid.updateComplete;
      grid.dispatchEvent(
        new CustomEvent('war-row-revealed', { detail: { rowId: id } }),
      );
    };
    await Promise.race([work(), cancelled]);
  }

  reducedMotion(): boolean {
    return (
      this.grid.respectReducedMotion !== false &&
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
