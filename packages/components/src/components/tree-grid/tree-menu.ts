/**
 * Context menu of war-tree-grid (A13-F11). Built-in items are referenced by
 * string id, custom items are resolved per node and cell, and the menu opens
 * from right-click, Shift+F10, the ContextMenu key or a touch long-press.
 */
import {
  html,
  nothing,
  type PropertyDeclarations,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { treeShortcutAria, treeShortcutHint } from './tree-commands.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export interface ContextMenuItem {
  id: string;
  label?: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  separator?: boolean;
  subMenu?: readonly (ContextMenuItem | string)[];
  /** Id of a registered command; label, shortcut and enabled state come from it. */
  command?: string;
  action?: (context: ContextMenuContext) => void | Promise<void>;
}

export interface ContextMenuContext {
  node: unknown;
  key: string;
  columnId: string;
  nodes: readonly string[];
  selection: readonly string[];
  api: WarTreeGrid['api'];
}

export interface ContextMenuConfig {
  items?: readonly (ContextMenuItem | string)[];
  builtIn?: boolean;
  loadingText?: string;
  longPressMs?: number;
}

export const TREE_MENU_BUILTINS = [
  'expandSubtree',
  'collapseSubtree',
  'copy',
  'exportNode',
  'separator',
] as const;

export interface ColumnMenuContext {
  columnId: string;
  header: string;
  api: WarTreeGrid['api'];
}

export const TREE_COLUMN_MENU_BUILTINS = [
  'sortAsc',
  'sortDesc',
  'clearSort',
  'pinLeft',
  'pinRight',
  'unpin',
  'autoSize',
  'hide',
  'filter',
  'chooseColumns',
  'reset',
] as const;

export interface ColumnMenuConfig {
  items?: readonly (ContextMenuItem | string)[];
  allowHideTree?: boolean;
}

export interface TreeMenuProps {
  getColumnMenuItems?: (
    context: ColumnMenuContext,
  ) =>
    | readonly (ContextMenuItem | string)[]
    | Promise<readonly (ContextMenuItem | string)[]>;
  onColumnMenuOpen?: (
    context: ColumnMenuContext & { items: readonly ContextMenuItem[] },
  ) => void;
  contextMenu?: boolean | ContextMenuConfig;
  getContextMenuItems?: (
    context: ContextMenuContext,
  ) =>
    | readonly (ContextMenuItem | string)[]
    | Promise<readonly (ContextMenuItem | string)[]>;
  onContextMenuOpen?: (
    context: ContextMenuContext & { items: readonly ContextMenuItem[] },
  ) => void;
  suppressBrowserContextMenu?: boolean;
}

interface OpenMenu {
  key: string;
  columnId: string;
  x: number;
  y: number;
  nodes: string[];
  items: ContextMenuItem[];
  loading: boolean;
  error?: string;
  active: number[];
  column?: boolean;
  returnTo?: HTMLElement;
}

export class TreeMenu {
  static properties: PropertyDeclarations = {
    contextMenu: { attribute: 'context-menu' },
    getContextMenuItems: { attribute: false },
    onContextMenuOpen: { attribute: false },
    suppressBrowserContextMenu: {
      attribute: 'suppress-browser-context-menu',
      type: Boolean,
    },
    getColumnMenuItems: { attribute: false },
    onColumnMenuOpen: { attribute: false },
  };

  open: OpenMenu | undefined;
  private seq = 0;
  private press: ReturnType<typeof setTimeout> | undefined;
  private typed = '';
  private typedAt = 0;
  private needsPlace = false;
  private needsFocus = false;

  constructor(private readonly grid: WarTreeGrid) {}

  private fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }
  private msg(key: string, fallback: string): string {
    const v = this.grid.intl.getMessage(key);
    return !v || v === key ? fallback : v;
  }
  private get g(): TreeMenuProps {
    return this.grid;
  }
  private get config(): ContextMenuConfig | undefined {
    const c = this.g.contextMenu;
    if (!c && !this.g.getContextMenuItems) return undefined;
    return typeof c === 'object' ? c : {};
  }
  get enabled(): boolean {
    return this.config !== undefined;
  }
  get isOpen(): boolean {
    return !!this.open;
  }

  sync(): void {
    if (this.open && !this.stillExists()) this.close(false);
  }
  afterUpdate(): void {
    const o = this.open;
    if (o && !this.stillExists()) {
      this.close(false);
      return;
    }
    const el = this.element();
    if (!o || !el) return;
    if (this.needsPlace) {
      this.needsPlace = false;
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 768;
      const r = el.getBoundingClientRect();
      let x = o.x;
      let y = o.y;
      if (r.width && x + r.width > vw) x = Math.max(0, x - r.width);
      if (r.height && y + r.height > vh) y = Math.max(0, y - r.height);
      el.style.setProperty('inset-inline-start', `${x}px`);
      el.style.setProperty('inset-block-start', `${y}px`);
    }
    if (this.needsFocus) {
      this.needsFocus = false;
      this.activeEl()?.focus();
    }
  }
  private stillExists(): boolean {
    const o = this.open;
    if (!o) return true;
    if (o.column) return this.grid.fieldsInOrder().includes(o.columnId);
    return !!this.grid.getNodeById(o.key);
  }
  private element(): HTMLElement | null {
    return (
      this.grid.renderRoot?.querySelector<HTMLElement>('.ctx-menu') ?? null
    );
  }
  private activeEl(): HTMLElement | null {
    const root = this.element();
    if (!root || !this.open) return null;
    const path = this.open.active;
    let menu: HTMLElement = root;
    for (let d = 0; d < path.length; d++) {
      const items = [...menu.children].filter(
        (c) => c.getAttribute('role') === 'menuitem',
      ) as HTMLElement[];
      const it = items[path[d]!];
      if (!it) return menu;
      if (d === path.length - 1) return it;
      const sub = it.nextElementSibling as HTMLElement | null;
      if (!sub) return it;
      menu = sub;
    }
    return menu;
  }

  // ------------------------------------------------------------ resolving

  private contextFor(key: string, columnId: string): ContextMenuContext {
    const selection = this.grid.getSelectedKeys();
    const nodes =
      selection.length > 1 && selection.includes(key) ? [...selection] : [key];
    return {
      node: this.grid.getNodeById(key)?.row,
      key,
      columnId,
      nodes,
      selection,
      api: this.grid.api,
    };
  }
  private builtIn(id: string): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`menu.${k}`, d);
    switch (id) {
      case 'separator':
        return { id: 'separator', separator: true };
      case 'expandSubtree':
        return {
          id,
          label: t('expandSubtree', 'Expand subtree'),
          action: (c) => {
            for (const k of c.nodes) g.expandSubtree(k);
          },
        };
      case 'collapseSubtree':
        return {
          id,
          label: t('collapseSubtree', 'Collapse subtree'),
          action: (c) => {
            for (const k of c.nodes) g.api.collapseNode(k);
          },
        };
      case 'copy':
        return {
          id,
          label: t('copy', 'Copy'),
          shortcut: 'Ctrl+C',
          action: (c) => {
            if (c.nodes.join() !== c.selection.join())
              g.api.selectNodes(c.nodes);
            g.clip.copySelection();
          },
        };
      case 'exportNode':
        return {
          id,
          label: t('exportNode', 'Export'),
          action: async (c) => {
            if (c.nodes.join() !== c.selection.join())
              g.api.selectNodes(c.nodes);
            await g.exportCsv({
              scope: 'selected',
              includeDescendantsOfSelected: true,
              download: false,
            } as never);
          },
        };
      default:
        return undefined;
    }
  }
  private normalize(
    list: readonly (ContextMenuItem | string)[],
  ): ContextMenuItem[] {
    const out: ContextMenuItem[] = [];
    for (const it of list) {
      let item = typeof it === 'string' ? this.builtIn(it) : { ...it };
      if (!item && typeof it === 'string' && this.grid.commandRegistry.get(it))
        item = { id: it, command: it };
      if (!item) {
        devWarn(
          'war-tree-grid',
          `unknown context menu item "${typeof it === 'string' ? it : it.id}"`,
          true,
        );
        continue;
      }
      if (item.command) {
        const cmd = this.grid.commandRegistry.get(item.command);
        if (!cmd) continue;
        const target = this.open;
        const ctx = {
          key: target?.key,
          columnId: target?.columnId,
          nodes: target?.nodes,
        };
        item.label ??= cmd.label ?? cmd.id;
        item.shortcut ??= cmd.shortcut
          ? treeShortcutHint(cmd.shortcut)
          : undefined;
        item.disabled ||= !this.grid.commandRegistry.canExecute(
          item.command,
          ctx,
        );
        const id = item.command;
        item.action ??= () =>
          void this.grid.commandRegistry
            .execute(id, ctx)
            .catch(() => undefined);
        (item as { aria?: string }).aria = cmd.shortcut
          ? treeShortcutAria(cmd.shortcut)
          : undefined;
      }
      if (item.subMenu) item.subMenu = this.normalize(item.subMenu);
      out.push(item);
    }
    return out;
  }

  // ---------------------------------------------------------------- open

  async show(
    key: string,
    columnId?: string,
    point?: { x: number; y: number },
  ): Promise<boolean> {
    if (!this.enabled || !this.grid.getNodeById(key)) return false;
    const cfg = this.config!;
    const col = columnId ?? this.grid.treeField;
    const ctx = this.contextFor(key, col);
    const id = ++this.seq;
    const rect = this.cellRect(key, col);
    const returnTo =
      this.grid.renderRoot?.querySelector<HTMLElement>(
        `.row[data-key="${CSS.escape(key)}"] .cell[data-field="${CSS.escape(col)}"]`,
      ) ?? undefined;
    const base =
      cfg.items ??
      (cfg.builtIn === false
        ? []
        : ['expandSubtree', 'collapseSubtree', 'copy']);
    this.open = {
      key,
      columnId: col,
      x: point?.x ?? rect.x,
      y: point?.y ?? rect.y,
      nodes: ctx.nodes as string[],
      items: [],
      loading: true,
      active: [0],
      returnTo,
    };
    this.needsPlace = true;
    this.grid.requestUpdate();
    let list: readonly (ContextMenuItem | string)[] = [
      ...base,
      ...this.grid.pluginHost.menuItems,
    ];
    try {
      const custom = this.g.getContextMenuItems;
      if (custom) {
        const res = custom({ ...ctx });
        list = [
          ...(res instanceof Promise ? await res : res),
          ...this.grid.pluginHost.menuItems,
        ];
      }
    } catch (error) {
      if (id !== this.seq || !this.open) return false;
      this.open.loading = false;
      this.open.error = error instanceof Error ? error.message : String(error);
      this.grid.requestUpdate();
      this.needsFocus = true;
      return true;
    }
    if (id !== this.seq || !this.open) return false;
    const items = this.normalize(list);
    this.open.items = items;
    this.open.loading = false;
    this.open.active = [
      Math.max(
        0,
        items.findIndex((i) => !i.disabled && !i.separator),
      ),
    ];
    this.needsFocus = true;
    this.grid.requestUpdate();
    this.fire('context-menu-open', {
      key,
      columnId: col,
      items: items.map((i) => i.id),
    });
    this.g.onContextMenuOpen?.({ ...ctx, items });
    return true;
  }
  get columnMenuEnabled(): boolean {
    const g = this.grid as unknown as { columnMenu?: unknown };
    return (
      !!this.g.getColumnMenuItems ||
      (typeof g.columnMenu === 'object' && g.columnMenu !== null)
    );
  }
  private columnConfig(): ColumnMenuConfig {
    const c = (this.grid as unknown as { columnMenu?: unknown }).columnMenu;
    return typeof c === 'object' && c ? c : {};
  }
  columnSuppressed(id: string): boolean {
    const def = this.grid.colsUi.cols
      .leaves(true)
      .find((l) => l.id === id)?.def;
    return !!def?.suppressColumnMenu;
  }
  private columnBuiltIn(id: string, col: string): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`columnMenu.${k}`, d);
    const visible = g.fieldsInOrder();
    const isTree = col === g.treeField;
    const cfg = this.columnConfig();
    switch (id) {
      case 'separator':
        return { id, separator: true };
      case 'sortAsc':
      case 'sortDesc':
        return {
          id,
          label: t(id, id === 'sortAsc' ? 'Sort ascending' : 'Sort descending'),
          action: () => {
            g.setSortModel([
              { colId: col, sort: id === 'sortAsc' ? 'asc' : 'desc' },
            ]);
          },
        };
      case 'clearSort':
        return {
          id,
          label: t(id, 'Clear sort'),
          action: () => void g.setSortModel([]),
        };
      case 'pinLeft':
        return {
          id,
          label: t(id, 'Pin left'),
          action: () => g.pinColumn(col, 'left'),
        };
      case 'pinRight':
        return {
          id,
          label: t(id, 'Pin right'),
          action: () => g.pinColumn(col, 'right'),
        };
      case 'unpin':
        return { id, label: t(id, 'Unpin'), action: () => g.unpinColumn(col) };
      case 'autoSize':
        return {
          id,
          label: t(id, 'Auto-size'),
          action: () => void g.autoSizeColumn(col),
        };
      case 'hide':
        return {
          id,
          label: t(id, 'Hide column'),
          disabled: visible.length <= 1 || (isTree && !cfg.allowHideTree),
          action: () => void g.setColumnVisible(col, false),
        };
      case 'filter':
        return {
          id,
          label: t(id, 'Filter…'),
          action: () => g.queryUi.toggleMenu(col),
        };
      case 'chooseColumns':
        return {
          id,
          label: t(id, 'Choose columns'),
          subMenu: g.colsUi.cols
            .leaves(true)
            .map((l) => l.id)
            .map((cid) => {
              const on = visible.includes(cid);
              const def = g.colsUi.cols
                .leaves(true)
                .find((l) => l.id === cid)?.def;
              return {
                id: `col:${cid}`,
                label: `${on ? '✓ ' : '   '}${def?.header ?? cid}`,
                disabled:
                  on &&
                  (visible.length <= 1 ||
                    (cid === g.treeField && !cfg.allowHideTree)),
                action: () => void g.setColumnVisible(cid, !on),
              };
            }),
        };
      case 'reset':
        return {
          id,
          label: t(id, 'Reset columns'),
          action: () => g.resetColumnState(),
        };
      default:
        return undefined;
    }
  }
  async showColumn(
    columnId: string,
    point?: { x: number; y: number },
    anchor?: HTMLElement,
  ): Promise<boolean> {
    const g = this.grid;
    if (!this.columnMenuEnabled || !g.fieldsInOrder().includes(columnId))
      return false;
    if (this.columnSuppressed(columnId)) return false;
    const def = g.colsUi.cols.leaves(true).find((l) => l.id === columnId)?.def;
    const ctx: ColumnMenuContext = {
      columnId,
      header: typeof def?.header === 'string' ? def.header : columnId,
      api: g.api,
    };
    const id = ++this.seq;
    const r = anchor?.getBoundingClientRect();
    this.open = {
      key: '',
      columnId,
      column: true,
      x: point?.x ?? r?.left ?? 0,
      y: point?.y ?? (r ? r.top + r.height : 0),
      nodes: [],
      items: [],
      loading: true,
      active: [0],
      returnTo:
        anchor ??
        g.renderRoot?.querySelector<HTMLElement>(
          `.hcell[data-col="${CSS.escape(columnId)}"]`,
        ) ??
        undefined,
    };
    this.needsPlace = true;
    g.requestUpdate();
    let list: readonly (ContextMenuItem | string)[] = this.columnConfig()
      .items ?? [
      'sortAsc',
      'sortDesc',
      'clearSort',
      'separator',
      'pinLeft',
      'pinRight',
      'unpin',
      'separator',
      'autoSize',
      'hide',
      'chooseColumns',
      'filter',
      'separator',
      'reset',
      ...this.grid.pluginHost.columnMenuItems,
    ];
    try {
      const custom = this.g.getColumnMenuItems;
      if (custom) {
        const res = custom(ctx);
        list = [
          ...(res instanceof Promise ? await res : res),
          ...this.grid.pluginHost.columnMenuItems,
        ];
      }
    } catch (error) {
      if (id !== this.seq || !this.open) return false;
      this.open.loading = false;
      this.open.error = error instanceof Error ? error.message : String(error);
      g.requestUpdate();
      this.needsFocus = true;
      return true;
    }
    if (id !== this.seq || !this.open) return false;
    const items = this.normalizeColumn(list, columnId);
    this.open.items = items;
    this.open.loading = false;
    this.open.active = [
      Math.max(
        0,
        items.findIndex((i) => !i.disabled && !i.separator),
      ),
    ];
    this.needsFocus = true;
    g.requestUpdate();
    this.fire('column-menu-open', { columnId, items: items.map((i) => i.id) });
    this.g.onColumnMenuOpen?.({ ...ctx, items });
    return true;
  }
  private normalizeColumn(
    list: readonly (ContextMenuItem | string)[],
    col: string,
  ): ContextMenuItem[] {
    return list.flatMap((it) => {
      const item =
        typeof it === 'string' ? this.columnBuiltIn(it, col) : { ...it };
      if (!item) {
        devWarn(
          'war-tree-grid',
          `unknown column menu item "${typeof it === 'string' ? it : it.id}"`,
          true,
        );
        return [];
      }
      if (item.subMenu) item.subMenu = this.normalizeColumn(item.subMenu, col);
      return [item];
    });
  }
  onHeaderKey(event: KeyboardEvent, columnId: string): boolean {
    if (!this.columnMenuEnabled || this.open) return false;
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      void this.showColumn(columnId);
      return true;
    }
    return false;
  }
  renderButton(
    columnId: string,
    label: string,
  ): TemplateResult | typeof nothing {
    if (!this.columnMenuEnabled || this.columnSuppressed(columnId))
      return nothing;
    const open = this.open?.column && this.open.columnId === columnId;
    return html`<button
      type="button"
      class="menu-btn col-menu-btn"
      data-col-menu=${columnId}
      aria-haspopup="menu"
      aria-expanded=${String(!!open)}
      aria-label=${this.msg('columnMenu.label', '{label} column options').replace('{label}', label)}
      @click=${(e: Event) => {
        e.stopPropagation();
        if (open) this.close();
        else
          void this.showColumn(
            columnId,
            undefined,
            e.currentTarget as HTMLElement,
          );
      }}
    >
      ⋮
    </button>`;
  }
  private cellRect(key: string, col: string): { x: number; y: number } {
    const el = this.grid.renderRoot?.querySelector<HTMLElement>(
      `.row[data-key="${CSS.escape(key)}"] .cell[data-field="${CSS.escape(col)}"]`,
    );
    const r = el?.getBoundingClientRect();
    return { x: r?.left ?? 0, y: (r?.top ?? 0) + (r?.height ?? 0) };
  }
  close(restoreFocus = true): void {
    const o = this.open;
    if (!o) return;
    this.open = undefined;
    this.seq++;
    this.grid.requestUpdate();
    this.fire(
      o.column ? 'column-menu-close' : 'context-menu-close',
      o.column ? { columnId: o.columnId } : { key: o.key },
    );
    if (restoreFocus) o.returnTo?.focus();
  }

  // -------------------------------------------------------------- events

  onContextMenu = (event: MouseEvent): void => {
    if (!this.enabled) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    const suppress = this.g.suppressBrowserContextMenu !== false;
    if (!row) {
      if (suppress) event.preventDefault();
      this.close(false);
      return;
    }
    if (suppress) event.preventDefault();
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    void this.show(row.dataset['key']!, cell?.dataset['field'], {
      x: event.clientX,
      y: event.clientY,
    });
  };
  onKeydown(event: KeyboardEvent): boolean {
    if (!this.enabled || this.open) return false;
    if (
      event.key === 'ContextMenu' ||
      (event.key === 'F10' && event.shiftKey)
    ) {
      const cell = this.grid.a11y.focusedCell;
      if (!cell) return false;
      event.preventDefault();
      void this.show(cell.rowId, cell.colId);
      return true;
    }
    return false;
  }
  onPointerDown(event: PointerEvent): void {
    if (!this.enabled || event.pointerType !== 'touch') return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row) return;
    clearTimeout(this.press);
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    this.press = setTimeout(() => {
      void this.show(row.dataset['key']!, cell?.dataset['field'], {
        x: event.clientX,
        y: event.clientY,
      });
    }, this.config?.longPressMs ?? 500);
  }
  cancelPress(): void {
    clearTimeout(this.press);
  }
  dispose(): void {
    clearTimeout(this.press);
  }

  private levelItems(path: readonly number[]): ContextMenuItem[] {
    let list = this.open?.items ?? [];
    for (let d = 0; d < path.length - 1; d++) {
      list = (list[path[d]!]?.subMenu as ContextMenuItem[] | undefined) ?? [];
    }
    return list;
  }
  private onMenuKey = (event: KeyboardEvent): void => {
    const o = this.open;
    if (!o) return;
    const path = [...o.active];
    const list = this.levelItems(path);
    const move = (dir: 1 | -1) => {
      const n = list.length;
      if (!n) return;
      let i = path[path.length - 1]!;
      for (let s = 0; s < n; s++) {
        i = (i + dir + n) % n;
        if (!list[i]!.separator && !list[i]!.disabled) break;
      }
      path[path.length - 1] = i;
      o.active = path;
    };
    const cur = list[path[path.length - 1]!];
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        move(1);
        break;
      case 'ArrowUp':
        move(-1);
        break;
      case 'Home':
        path[path.length - 1] = list.findIndex(
          (i) => !i.separator && !i.disabled,
        );
        o.active = path;
        break;
      case 'End':
        path[path.length - 1] =
          list.length -
          1 -
          [...list].reverse().findIndex((i) => !i.separator && !i.disabled);
        o.active = path;
        break;
      case 'ArrowRight':
        if (cur?.subMenu?.length && !cur.disabled) o.active = [...path, 0];
        else handled = false;
        break;
      case 'ArrowLeft':
        if (path.length > 1) o.active = path.slice(0, -1);
        else handled = false;
        break;
      case 'Escape':
        if (path.length > 1) o.active = path.slice(0, -1);
        else this.close();
        break;
      case 'Tab':
        this.close(false);
        handled = false;
        break;
      case 'Enter':
      case ' ':
        if (cur) void this.activate(cur);
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
          const now = Date.now();
          this.typed =
            now - this.typedAt > 600 ? event.key : this.typed + event.key;
          this.typedAt = now;
          const q = this.typed.toLowerCase();
          const at = list.findIndex(
            (i) => !i.disabled && (i.label ?? i.id).toLowerCase().startsWith(q),
          );
          if (at >= 0) {
            path[path.length - 1] = at;
            o.active = path;
          }
        } else handled = false;
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
      this.needsFocus = !!this.open;
      this.grid.requestUpdate();
    }
  };
  async activate(item: ContextMenuItem): Promise<void> {
    const o = this.open;
    if (!o || item.disabled || item.separator) return;
    if (item.subMenu?.length) {
      const path = [...o.active];
      o.active = [...path, 0];
      this.needsFocus = true;
      this.grid.requestUpdate();
      return;
    }
    const ctx = o.column
      ? ({
          ...this.contextFor('', o.columnId),
          key: '',
          nodes: [],
        } as ContextMenuContext)
      : this.contextFor(o.key, o.columnId);
    if (!o.column) ctx.nodes = o.nodes;
    this.close();
    try {
      await item.action?.(ctx);
    } catch (error) {
      devWarn(
        'war-tree-grid',
        `context menu action "${item.id}" failed: ${String(error)}`,
        true,
      );
    }
  }

  // -------------------------------------------------------------- render

  private renderList(
    items: readonly ContextMenuItem[],
    path: number[],
  ): TemplateResult {
    const o = this.open!;
    const depth = path.length;
    return html`${items.map((it, i) => {
      if (it.separator)
        return html`<div role="separator" class="ctx-sep"></div>`;
      const here = [...path, i];
      const inPath =
        here.every((v, d) => o.active[d] === v) &&
        o.active.length >= here.length;
      const isActive = inPath && o.active.length === here.length;
      return html`<div
          role="menuitem"
          class="ctx-item"
          data-id=${it.id}
          tabindex=${isActive ? '0' : '-1'}
          aria-disabled=${it.disabled ? 'true' : nothing}
          aria-keyshortcuts=${(it as { aria?: string }).aria ?? nothing}
          aria-haspopup=${it.subMenu?.length ? 'menu' : nothing}
          aria-expanded=${it.subMenu?.length ? String(inPath && o.active.length > here.length) : nothing}
          @click=${(e: Event) => {
            e.stopPropagation();
            void this.activate(it);
          }}
          @pointerenter=${() => {
            if (!it.disabled) o.active = here;
          }}
        >
          ${it.icon ? html`<span class="ctx-icon" aria-hidden="true">${it.icon}</span>` : nothing}
          <span class="ctx-label">${it.label ?? it.id}</span>
          ${it.shortcut ? html`<span class="ctx-shortcut">${it.shortcut}</span>` : nothing}
        </div>
        ${
          it.subMenu?.length && inPath && o.active.length > here.length
            ? html`<div
                role="menu"
                class="ctx-sub"
                aria-label=${it.label ?? it.id}
              >
                ${this.renderList(it.subMenu as ContextMenuItem[], here)}
              </div>`
            : nothing
        }`;
    })}${depth ? nothing : nothing}`;
  }
  render(): TemplateResult | typeof nothing {
    const o = this.open;
    if (!o) return nothing;
    return html`<div
      class="ctx-menu"
      role="menu"
      aria-label=${this.msg('menu.label', 'Context menu')}
      aria-busy=${o.loading ? 'true' : nothing}
      @keydown=${this.onMenuKey}
      @focusout=${() => {
        setTimeout(() => {
          if (!this.open || !this.grid.isConnected) return;
          const now = (this.grid.renderRoot as ShadowRoot)
            .activeElement as HTMLElement | null;
          if (now && !this.element()?.contains(now) && now.tagName !== 'BODY')
            this.close(false);
        }, 0);
      }}
    >
      ${
        o.loading
          ? html`<div
              role="menuitem"
              aria-disabled="true"
              class="ctx-item ctx-loading"
              tabindex="0"
            >
              ${this.config?.loadingText ?? 'Loading…'}
            </div>`
          : o.error
            ? html`<div
                role="menuitem"
                aria-disabled="true"
                class="ctx-item ctx-error"
                tabindex="0"
              >
                ${o.error}
              </div>`
            : this.renderList(o.items, [])
      }
    </div>`;
  }
}
