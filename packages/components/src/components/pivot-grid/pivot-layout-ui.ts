import { html, nothing, type TemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import {
  PIVOT_AREAS,
  PivotLayoutModel,
  type LayoutHost,
  type WarPivotGridArea,
  type WarPivotGridLayoutResult,
  type WarPivotGridLayoutSource,
  type WarPivotGridLayoutState,
  type WarPivotGridValueItem,
} from './pivot-layout.js';
import {
  buildFieldTree,
  flattenTree,
  searchFieldTree,
  windowRange,
  type PivotTreeNode,
} from './pivot-field-tree.js';

export interface WarPivotGridFieldListOptions {
  enabled?: boolean;
  mode?: 'docked' | 'dialog';
  position?: 'start' | 'end';
  visible?: boolean;
  allowDragDrop?: boolean;
  search?: {
    enabled?: boolean;
    mode?: 'contains' | 'startsWith';
    debounceMs?: number;
    matchDataField?: boolean;
  };
  folderSeparator?: string;
  expandFoldersByDefault?: boolean;
  sortFields?: 'none' | 'asc';
  allowCaptionEdit?: boolean;
  updateMode?: 'immediate' | 'deferred';
  showUpdateModeToggle?: boolean;
  keyboardMoveMode?: 'menu' | 'grab' | 'both';
  shortcuts?: { menu?: string; grab?: string; describe?: string };
  areaLimits?: Partial<Record<WarPivotGridArea, number>>;
  allowDuplicateValueFields?: boolean;
  summaryTypes?: readonly string[];
  layout?: 'stacked' | 'sideBySide' | 'treeOnly' | 'zonesOnly';
  zoneGrid?: '2x2' | '1x4';
  width?: number;
  resizable?: boolean;
  virtualization?: boolean;
  itemHeight?: number;
  viewportHeight?: number;
  lazyFolders?: boolean;
  fieldsProvider?: (
    folderPath: string,
  ) => Promise<{ name: string; caption?: string; displayFolder?: string }[]>;
  filterPopup?: {
    search?: boolean;
    searchMode?: 'contains' | 'startsWith';
    searchDebounceMs?: number;
    /** Keep the existing selection when a search result is confirmed. */
    addToSelection?: boolean;
    virtualize?: boolean;
  };
}

export interface WarPivotGridGroupingBarOptions {
  enabled?: boolean;
  areas?: readonly WarPivotGridArea[];
  showSortIndicator?: boolean;
  showFilterButton?: boolean;
  allowDragDrop?: boolean;
  acceptExternalDrops?: boolean;
}

export interface WarPivotGridLayoutPreset {
  name: string;
  layout: Partial<WarPivotGridLayoutState>;
  isDefault?: boolean;
}

export interface WarPivotGridLayoutHistoryOptions {
  enabled?: boolean;
  limit?: number;
}

export interface WarPivotGridPersistenceAdapter {
  load(key: string): unknown;
  save(key: string, value: unknown): unknown;
  clear(key: string): unknown;
}

export interface WarPivotGridLayoutPersistenceOptions {
  enabled?: boolean;
  key?: string;
  adapter?: WarPivotGridPersistenceAdapter;
  include?: readonly WarPivotGridArea[];
  debounceMs?: number;
  migrate?: (stored: unknown) => WarPivotGridLayoutState | undefined;
}

import {
  reorderIndex,
  reorderKey,
  type WarPivotGridA11yExtended,
} from './pivot-a11.js';

export interface WarPivotGridA11yOptions extends WarPivotGridA11yExtended {
  announceLayoutChanges?: 'off' | 'brief' | 'verbose';
  describeLayoutShortcut?: string;
}

export type WarPivotGridMessages = Readonly<Record<string, string>>;

export interface WarPivotGridFieldFilter {
  type: 'include' | 'exclude';
  values: unknown[];
}

/** Default texts; every announcement and label comes from these keys. */
export const PIVOT_MESSAGES: Record<string, string> = {
  'fieldList.title': 'Field list',
  'fieldList.open': 'Field list',
  'fieldList.close': 'Close field list',
  'fieldList.search': 'Search fields',
  'fieldList.tree': 'Fields',
  'fieldList.empty': 'Add fields from the list to build the pivot.',
  'fieldList.apply': 'Update',
  'fieldList.discard': 'Discard',
  'fieldList.defer': 'Defer layout update',
  'fieldList.undo': 'Undo',
  'fieldList.redo': 'Redo',
  'fieldList.splitter': 'Resize field list',
  'area.rows': 'Rows',
  'area.columns': 'Columns',
  'area.values': 'Values',
  'area.filters': 'Filters',
  'chip.remove': 'Remove {field}',
  'chip.filter': 'Filter {field}',
  'chip.settings': 'Settings for {field}',
  'menu.moveTo': 'Move to {area}',
  'menu.up': 'Move up',
  'menu.down': 'Move down',
  'menu.remove': 'Remove',
  'grab.picked':
    '{field} picked up. Use the arrow keys to choose a place, Space to drop, Escape to cancel.',
  'grab.target': '{area}, position {position} of {count}',
  'grab.dropped': '{field} dropped in {area}, position {position}.',
  'grab.canceled': 'Move canceled.',
  'layout.summary':
    'Rows: {rows}. Columns: {columns}. Values: {values}. Filters: {filters}.',
  'layout.none': 'none',
  'layout.updated': 'Layout updated. {summary}',
  'layout.verbose': 'Layout updated by {source}. {summary}',
  'filter.title': 'Filter {field}',
  'filter.search': 'Search members',
  'filter.selectAll': 'Select all',
  'filter.include': 'Include selected',
  'filter.exclude': 'Exclude selected',
  'filter.apply': 'Apply',
  'filter.cancel': 'Cancel',
  'filter.clear': 'Clear',
  'filter.empty': 'Select at least one member, or use Clear.',
  'filter.type': 'Filter type',
  'filter.operator': 'Operator',
  'filter.value': 'Value',
  'filter.valueTo': 'To',
  'filter.direction': 'Direction',
  'filter.count': 'Count',
  'filter.ties': 'Ties',
  'filter.from': 'From',
  'filter.dateTo': 'Until',
  'filter.invalid': 'Enter a valid value for this filter.',
  'value.title': 'Settings for {field}',
  'value.summary': 'Summarize by',
  'value.caption': 'Caption',
  'value.autoCaption': '{summary} of {field}',
  'caption.edit': 'Edit caption of {field}',
  'confirm.pending': 'Layout changes are pending. Apply or discard them.',
  'persist.loading': 'Restoring layout',
  'a11y.fieldList': 'Pivot field list',
};

export interface ControllerHost {
  readonly shadowRoot: ShadowRoot | null;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
  fieldList: WarPivotGridFieldListOptions | undefined;
  groupingBar: WarPivotGridGroupingBarOptions | undefined;
  layoutPresets: readonly WarPivotGridLayoutPreset[] | undefined;
  layoutHistory: WarPivotGridLayoutHistoryOptions | undefined;
  layoutPersistence: WarPivotGridLayoutPersistenceOptions | undefined;
  a11y: WarPivotGridA11yOptions | undefined;
  announceMessage(message: string): void;
  a11yRowCount(): number;
  a11yText(key: string, params?: Record<string, string | number>): string;
  messages: WarPivotGridMessages | undefined;
  readonly fieldDefMap: ReadonlyMap<
    string,
    {
      name: string;
      caption?: string;
      displayFolder?: string;
      allowedAreas?: readonly string[];
      allowRemove?: boolean;
      dataType?: string;
      visible?: boolean;
    }
  >;
  readonly fieldDefs: readonly {
    name: string;
    caption?: string;
    displayFolder?: string;
    allowedAreas?: readonly string[];
    allowRemove?: boolean;
    dataType?: string;
    visible?: boolean;
  }[];
  dispatchEvent(event: Event): boolean;
  /** Applies the layout to the engine properties. */
  pushLayout(layout: WarPivotGridLayoutState): void;
  fieldMembers(field: string): { key: string; label: string; value: unknown }[];
  fieldFilters: Map<string, WarPivotGridFieldFilter>;
  refilter(): void;
  applyMemberFilter(
    field: string,
    filter: WarPivotGridFieldFilter | undefined,
  ): boolean;
  applyLabelFilter(field: string, filter: unknown): boolean;
  fetchPopupMembers(field: string, search: string): void;
  warn(message: string): void;
}

const dflt = {
  summary: [
    'sum',
    'average',
    'count',
    'countNonEmpty',
    'distinctCount',
    'min',
    'max',
    'median',
    'stdev',
    'variance',
  ],
};

export class PivotLayoutController {
  readonly model: PivotLayoutModel;
  captions = new Map<string, string>();
  search = '';
  folderState = new Map<string, boolean>();
  private savedFolders: Map<string, boolean> | undefined;
  dragging: { id: string; touch?: boolean } | undefined;
  grab: { id: string; area: WarPivotGridArea; index: number } | undefined;
  menu: { id: string } | undefined;
  message = '';
  announcement = '';
  popup:
    | {
        field: string;
        type: 'include' | 'exclude';
        selected: Set<string>;
        query: string;
        scroll: number;
        error?: string;
        mode?: 'members' | 'label' | 'value' | 'topN' | 'date';
        operator?: string;
        direction?: 'top' | 'bottom';
        count?: string;
        ties?: 'strict' | 'includeTies';
        dateFrom?: string;
        dateTo?: string;
        value?: string;
        valueTo?: string;
        timer?: ReturnType<typeof setTimeout>;
        searchText?: string;
      }
    | undefined;
  dialog: { id: string; summaryType: string; caption: string } | undefined;
  editing: string | undefined;
  confirming = false;
  restoring = false;
  visible = false;
  panelWidth: number | undefined;
  treeScroll = 0;
  lazy = new Map<
    string,
    { name: string; caption: string; displayFolder?: string }[]
  >();
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private touchTimer: ReturnType<typeof setTimeout> | undefined;
  private lastSource: WarPivotGridLayoutSource = 'api';
  searchQuery = '';

  constructor(private readonly host: ControllerHost) {
    const h = host;
    const layoutHost: LayoutHost = {
      fieldRule: (field) => {
        const d = h.fieldDefMap.get(field);
        return {
          exists: !!d,
          ...(d?.allowedAreas ? { allowedAreas: d.allowedAreas } : {}),
          ...(d?.allowRemove === undefined
            ? {}
            : { allowRemove: d.allowRemove }),
        };
      },
      updateMode: () => h.fieldList?.updateMode ?? 'immediate',
      areaLimits: () => h.fieldList?.areaLimits ?? {},
      allowDuplicateValueFields: () =>
        h.fieldList?.allowDuplicateValueFields ?? true,
      historyLimit: () =>
        h.layoutHistory?.enabled === false ? 0 : (h.layoutHistory?.limit ?? 50),
      fire: (name, detail, cancelable) => {
        const holds: Promise<unknown>[] = [];
        const event = new CustomEvent(`war-${name}`, {
          detail,
          bubbles: true,
          composed: true,
          cancelable: cancelable ?? false,
        }) as CustomEvent & { holds?: Promise<unknown>[] };
        Object.assign(event, detail, {
          holds,
          waitUntil: (p: Promise<unknown>) => holds.push(p),
        });
        h.dispatchEvent(event);
        return event;
      },
      validateDrop: (info) => {
        const event = new CustomEvent('war-field-drop-validating', {
          detail: { ...info, message: '' },
          bubbles: true,
          composed: true,
          cancelable: true,
        });
        h.dispatchEvent(event);
        if (!event.defaultPrevented) return undefined;
        const message = (event.detail as { message?: string }).message;
        this.message = message || `Cannot place ${info.field} in ${info.area}`;
        return this.message;
      },
      applied: (layout, source) => {
        this.lastSource = source;
        h.pushLayout(layout);
        this.afterApplied(layout, source);
        h.requestUpdate();
      },
      warn: (m) => h.warn(m),
    };
    this.model = new PivotLayoutModel(layoutHost);
  }

  // --------------------------------------------------------------- text

  t(key: string, params: Record<string, string | number> = {}): string {
    const base = this.host.messages?.[key] ?? PIVOT_MESSAGES[key] ?? key;
    return base.replace(/\{(\w+)\}/g, (_, k: string) =>
      String(params[k] ?? ''),
    );
  }

  captionOf(field: string): string {
    return (
      this.captions.get(field) ??
      this.host.fieldDefMap.get(field)?.caption ??
      field
    );
  }

  private areaLabel(area: WarPivotGridArea): string {
    return this.t(`area.${area}`);
  }

  private chipLabel(id: string): string {
    const v = this.model.working.values.find((x) => x.id === id);
    if (v) return this.valueCaption(v);
    return this.captionOf(id);
  }

  valueCaption(v: WarPivotGridValueItem): string {
    return (
      v.caption ??
      this.t('value.autoCaption', {
        summary: v.summaryType ?? 'sum',
        field: this.captionOf(v.field),
      })
    );
  }

  /** The text announced and returned for screen readers. */
  describeLayout(): string {
    const w = this.model.working;
    const list = (ids: string[]) =>
      ids.length
        ? ids.map((i) => this.chipLabel(i)).join(', ')
        : this.t('layout.none');
    return this.t('layout.summary', {
      rows: list(w.rows),
      columns: list(w.columns),
      values: list(w.values.map((v) => v.id)),
      filters: list(w.filters),
    });
  }

  announce(text: string): void {
    this.announcement = text;
    this.host.requestUpdate();
  }

  private afterApplied(
    layout: WarPivotGridLayoutState,
    source: WarPivotGridLayoutSource,
  ): void {
    const mode = this.host.a11y?.announceLayoutChanges ?? 'brief';
    if (mode !== 'off') {
      clearTimeout(this.announceTimer);
      this.announceTimer = setTimeout(() => {
        const summary = this.describeLayout();
        this.announce(
          mode === 'verbose'
            ? this.t('layout.verbose', { source, summary })
            : this.t('layout.updated', { summary }),
        );
      }, 120);
    }
    const p = this.host.layoutPersistence;
    if (p?.enabled) {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(
        () => void this.save(layout),
        p.debounceMs ?? 300,
      );
    }
  }

  // ------------------------------------------------------- persistence

  private adapter(): WarPivotGridPersistenceAdapter {
    return (
      this.host.layoutPersistence?.adapter ?? {
        load: (k) => {
          const raw = globalThis.localStorage?.getItem(k);
          return raw ? (JSON.parse(raw) as unknown) : undefined;
        },
        save: (k, v) => globalThis.localStorage?.setItem(k, JSON.stringify(v)),
        clear: (k) => globalThis.localStorage?.removeItem(k),
      }
    );
  }

  private key(): string {
    return this.host.layoutPersistence?.key ?? 'war-pivot-grid-layout';
  }

  async save(layout: WarPivotGridLayoutState): Promise<void> {
    const include = this.host.layoutPersistence?.include;
    const keep = (a: WarPivotGridArea) => !include || include.includes(a);
    await this.adapter().save(this.key(), {
      version: layout.version,
      layout: {
        version: layout.version,
        rows: keep('rows') ? layout.rows : [],
        columns: keep('columns') ? layout.columns : [],
        filters: keep('filters') ? layout.filters : [],
        values: keep('values') ? layout.values : [],
      },
    });
  }

  /** Loads the stored layout; the grid shows a loading state meanwhile. */
  async restore(): Promise<boolean> {
    if (!this.host.layoutPersistence?.enabled) return false;
    this.restoring = true;
    this.host.requestUpdate();
    try {
      const stored = (await this.adapter().load(this.key())) as
        { version?: number; layout?: WarPivotGridLayoutState } | undefined;
      if (!stored?.layout) return false;
      let layout: WarPivotGridLayoutState | undefined = stored.layout;
      if (stored.version !== this.model.applied.version) {
        layout = this.host.layoutPersistence.migrate?.(stored);
        if (!layout) {
          this.host.warn(
            `Stored layout has schema version ${String(stored.version)}; discarded`,
          );
          return false;
        }
      }
      this.model.setLayout(layout, { source: 'api' });
      this.host.dispatchEvent(
        new CustomEvent('war-layout-restored', {
          detail: { layout },
          bubbles: true,
          composed: true,
        }),
      );
      return true;
    } finally {
      this.restoring = false;
      this.host.requestUpdate();
    }
  }

  async clearPersisted(): Promise<void> {
    await this.adapter().clear(this.key());
  }

  // ------------------------------------------------------------- presets

  applyPreset(
    name: string,
    options: { strict?: boolean } = {},
  ): WarPivotGridLayoutResult {
    const preset = this.host.layoutPresets?.find((p) => p.name === name);
    if (!preset) return { ok: false, errors: [`Unknown preset "${name}"`] };
    const res = this.model.setLayout(preset.layout, {
      source: 'preset',
      ...options,
    });
    if (res.ok) {
      this.host.dispatchEvent(
        new CustomEvent('war-preset-applied', {
          detail: { name },
          bubbles: true,
          composed: true,
        }),
      );
    }
    return res;
  }

  // ------------------------------------------------------------ captions

  setCaption(field: string, caption: string): boolean {
    const previous = this.captionOf(field);
    const event = new CustomEvent('war-field-caption-changing', {
      detail: { field, caption, previous, cancel: false },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    this.host.dispatchEvent(event);
    if (event.defaultPrevented || (event.detail as { cancel: boolean }).cancel)
      return false;
    this.captions.set(field, caption);
    const dup = this.host.fieldDefs.some(
      (f) => f.name !== field && this.captionOf(f.name) === caption,
    );
    if (dup) this.host.warn(`Two fields share the caption "${caption}"`);
    this.host.dispatchEvent(
      new CustomEvent('war-field-caption-changed', {
        detail: { field, caption, previous },
        bubbles: true,
        composed: true,
      }),
    );
    this.host.pushLayout(this.model.applied);
    this.host.requestUpdate();
    return true;
  }

  resetCaption(field: string): void {
    this.captions.delete(field);
    this.host.pushLayout(this.model.applied);
    this.host.requestUpdate();
  }

  // ---------------------------------------------------------- field tree

  private fieldNodes(): PivotTreeNode[] {
    const fl = this.host.fieldList;
    const fields = [
      ...this.host.fieldDefs
        .filter((f) => f.visible !== false)
        .map((f) => ({
          name: f.name,
          caption: this.captionOf(f.name),
          ...(f.displayFolder ? { displayFolder: f.displayFolder } : {}),
        })),
      ...[...this.lazy.values()]
        .flat()
        .map((f) => ({ ...f, caption: this.captionOf(f.name) })),
    ];
    return buildFieldTree(fields, {
      ...(fl?.folderSeparator === undefined
        ? {}
        : { separator: fl.folderSeparator }),
      sort: fl?.sortFields ?? 'none',
    });
  }

  folderOpen(id: string): boolean {
    if (this.search && this.searchFolders.has(id)) return true;
    return (
      this.folderState.get(id) ??
      this.host.fieldList?.expandFoldersByDefault ??
      false
    );
  }
  private searchFolders = new Set<string>();

  toggleFolder(id: string): void {
    const open = !this.folderOpen(id);
    this.folderState.set(id, open);
    this.host.dispatchEvent(
      new CustomEvent('war-folder-toggle', {
        detail: { path: id, expanded: open },
        bubbles: true,
        composed: true,
      }),
    );
    const fp = this.host.fieldList?.fieldsProvider;
    if (open && fp && this.host.fieldList?.lazyFolders && !this.lazy.has(id))
      void fp(id).then((list) => {
        this.lazy.set(
          id,
          list.map((f) => ({
            ...f,
            caption: f.caption ?? f.name,
            displayFolder: id.replaceAll(
              '/',
              this.host.fieldList?.folderSeparator ?? '\\',
            ),
          })),
        );
        this.host.requestUpdate();
      });
    this.host.requestUpdate();
  }

  setSearch(query: string): void {
    this.searchQuery = query;
    const fl = this.host.fieldList?.search;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      if (query && !this.search) this.savedFolders = new Map(this.folderState);
      if (!query && this.savedFolders) {
        this.folderState = this.savedFolders;
        this.savedFolders = undefined;
      }
      this.search = query;
      const result = searchFieldTree(this.fieldNodes(), query, {
        ...(fl?.mode ? { mode: fl.mode } : {}),
        ...(fl?.matchDataField === undefined
          ? {}
          : { matchDataField: fl.matchDataField }),
      });
      this.searchFolders = result.folders;
      this.host.dispatchEvent(
        new CustomEvent('war-field-search', {
          detail: { query, count: result.count },
          bubbles: true,
          composed: true,
        }),
      );
      this.host.requestUpdate();
    }, fl?.debounceMs ?? 150);
  }

  visibleRows() {
    const fl = this.host.fieldList?.search;
    const base = this.fieldNodes();
    const tree = this.search
      ? searchFieldTree(base, this.search, {
          ...(fl?.mode ? { mode: fl.mode } : {}),
          ...(fl?.matchDataField === undefined
            ? {}
            : { matchDataField: fl.matchDataField }),
        }).tree
      : base;
    return flattenTree(tree, (id) => this.folderOpen(id));
  }

  // ---------------------------------------------------------------- panel

  show(): void {
    const fl = this.host.fieldList;
    if (!fl?.enabled) {
      this.host.warn('showFieldList() ignored: fieldList.enabled is false');
      return;
    }
    this.setVisible(true);
  }

  hide(): void {
    this.setVisible(false);
  }

  setVisible(v: boolean): void {
    if (this.visible === v) return;
    this.visible = v;
    this.host.dispatchEvent(
      new CustomEvent('war-field-list-visible-change', {
        detail: v,
        bubbles: true,
        composed: true,
      }),
    );
    this.host.requestUpdate();
  }

  // ---------------------------------------------------------- interaction

  dragStart(id: string, touch = false): void {
    this.dragging = { id, touch };
    this.host.dispatchEvent(
      new CustomEvent('war-field-drag-start', {
        detail: { field: id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  cancelDrag(): void {
    this.dragging = undefined;
    clearTimeout(this.touchTimer);
    this.grab = undefined;
  }

  /** Completes a drop of the dragged field into `area` at `index`. */
  drop(
    area: WarPivotGridArea,
    index: number,
    source: WarPivotGridLayoutSource = 'drag',
  ): WarPivotGridLayoutResult {
    const d = this.dragging;
    this.dragging = undefined;
    if (!d) return { ok: false, errors: ['No drag in progress'] };
    this.message = '';
    return this.moveWithEvents(d.id, area, index, source);
  }

  private moveWithEvents(
    id: string,
    area: WarPivotGridArea,
    index: number,
    source: WarPivotGridLayoutSource,
  ): WarPivotGridLayoutResult {
    const field =
      this.model.working.values.find((v) => v.id === id)?.field ?? id;
    const before = this.model.fieldInfo(id);
    const res = this.model.moveField(id, area, index, source);
    if (res.ok) {
      this.host.dispatchEvent(
        new CustomEvent('war-field-drop', {
          detail: { field, area, index, source },
          bubbles: true,
          composed: true,
        }),
      );
      if (before && before.area === area && before.areaIndex !== index)
        this.host.dispatchEvent(
          new CustomEvent('war-field-reorder', {
            detail: {
              field,
              oldIndex: before.areaIndex,
              newIndex: Math.min(index, this.model.areaIds(area).length - 1),
            },
            bubbles: true,
            composed: true,
          }),
        );
    } else if (!this.message) this.message = res.errors[0] ?? '';
    this.host.requestUpdate();
    return res;
  }

  moveField(
    id: string,
    area: WarPivotGridArea,
    index?: number,
    source: WarPivotGridLayoutSource = 'api',
  ): boolean {
    this.message = '';
    const res = this.moveWithEvents(
      id,
      area,
      index ?? Number.MAX_SAFE_INTEGER,
      source,
    );
    this.host.dispatchEvent(
      new CustomEvent('war-field-move-requested', {
        detail: { id, area, index, source, ok: res.ok },
        bubbles: true,
        composed: true,
      }),
    );
    return res.ok;
  }

  private keyboardMode(): 'menu' | 'grab' | 'both' {
    return this.host.fieldList?.keyboardMoveMode ?? 'both';
  }

  onChipKey(
    event: KeyboardEvent,
    id: string,
    area: WarPivotGridArea | undefined,
  ): void {
    const sc = this.host.fieldList?.shortcuts ?? {};
    const mode = this.keyboardMode();
    const g = this.grab;
    if (!g && this.reorderByKey(event, id)) return;
    if (g) {
      const areas = PIVOT_AREAS;
      let { area: ta, index } = g;
      const count = (a: WarPivotGridArea) => this.model.areaIds(a).length;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.grab = undefined;
        this.announce(this.t('grab.canceled'));
        return this.host.requestUpdate();
      }
      if (event.key === 'Enter' || event.key === (sc.grab ?? ' ')) {
        event.preventDefault();
        this.grab = undefined;
        const res = this.moveWithEvents(g.id, g.area, g.index, 'keyboard');
        if (res.ok)
          this.announce(
            this.t('grab.dropped', {
              field: this.chipLabel(g.id),
              area: this.areaLabel(g.area),
              position: g.index + 1,
            }),
          );
        void this.host.updateComplete.then(() => this.focusChip(g.id));
        return;
      }
      if (event.key === 'ArrowUp') index = Math.max(0, index - 1);
      else if (event.key === 'ArrowDown')
        index = Math.min(count(ta), index + 1);
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const i = areas.indexOf(ta) + (event.key === 'ArrowRight' ? 1 : -1);
        ta = areas[(i + areas.length) % areas.length] as WarPivotGridArea;
        index = count(ta);
      } else return;
      event.preventDefault();
      this.grab = { id: g.id, area: ta, index };
      this.announce(
        this.t('grab.target', {
          area: this.areaLabel(ta),
          position: index + 1,
          count: count(ta) + (area === ta ? 0 : 1),
        }),
      );
      return this.host.requestUpdate();
    }
    if (
      (mode === 'grab' || mode === 'both') &&
      event.key === (sc.grab ?? ' ')
    ) {
      event.preventDefault();
      const info = this.model.fieldInfo(id);
      this.grab = {
        id,
        area: info?.area ?? 'rows',
        index: info?.areaIndex ?? this.model.areaIds('rows').length,
      };
      this.announce(this.t('grab.picked', { field: this.chipLabel(id) }));
      return this.host.requestUpdate();
    }
    if (
      (mode === 'menu' || mode === 'both') &&
      event.key === (sc.menu ?? 'Enter')
    ) {
      event.preventDefault();
      this.menu = { id };
      this.host.requestUpdate();
      void this.host.updateComplete.then(() =>
        this.host.shadowRoot
          ?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
          ?.focus(),
      );
      return;
    }
    if (event.key === 'Delete') {
      event.preventDefault();
      this.model.removeField(id, 'keyboard');
    }
  }

  /** Alt+Arrow (or the configured modifier) moves a chip one place in its area. */
  private reorderByKey(event: KeyboardEvent, id: string): boolean {
    const dir = reorderKey(
      event.key,
      this.host.a11y?.reorderModifier ?? 'Alt',
      event,
      this.host.a11y?.direction === 'rtl',
    );
    const info = this.model.fieldInfo(id);
    if (!dir || !info?.area) return false;
    event.preventDefault();
    const size = this.model.areaIds(info.area).length;
    const to = reorderIndex(info.areaIndex, size, dir);
    if (to.disabled) return true;
    this.moveWithEvents(id, info.area, to.index, 'keyboard');
    this.announce(`${this.chipLabel(id)} moved, ${to.index + 1} of ${size}`);
    void this.host.updateComplete.then(() => this.focusChip(id));
    return true;
  }

  focusChip(id: string): void {
    this.host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)
      ?.focus();
  }

  menuMove(area: WarPivotGridArea): void {
    const id = this.menu?.id;
    this.menu = undefined;
    if (!id) return;
    this.message = '';
    const res = this.moveWithEvents(
      id,
      area,
      Number.MAX_SAFE_INTEGER,
      'keyboard',
    );
    if (res.ok) void this.host.updateComplete.then(() => this.focusChip(id));
  }

  menuShift(delta: number): void {
    const id = this.menu?.id;
    this.menu = undefined;
    const info = id ? this.model.fieldInfo(id) : undefined;
    if (!id || !info?.area) return;
    this.moveWithEvents(
      id,
      info.area,
      Math.max(0, info.areaIndex + delta),
      'keyboard',
    );
    void this.host.updateComplete.then(() => this.focusChip(id));
  }

  menuRemove(): void {
    const id = this.menu?.id;
    this.menu = undefined;
    if (id) this.model.removeField(id, 'keyboard');
  }

  /** Whether `id` may go to `area` (used to disable menu items). */
  allowedIn(id: string, area: WarPivotGridArea): boolean {
    const field =
      this.model.working.values.find((v) => v.id === id)?.field ?? id;
    const rule = this.host.fieldDefMap.get(field);
    return !rule?.allowedAreas || rule.allowedAreas.includes(area);
  }

  // ---------------------------------------------------------- filter popup

  private popupReturn: HTMLElement | undefined;

  /** Escape closes without applying and returns focus; Ctrl+A selects every member. */
  private onPopupKey(e: KeyboardEvent): void {
    const p = this.popup;
    if (!p) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.popup = undefined;
      this.host.requestUpdate();
      const back = this.popupReturn;
      void this.host.updateComplete.then(() => back?.focus());
      return;
    }
    if (
      (e.key === 'a' || e.key === 'A') &&
      (e.ctrlKey || e.metaKey) &&
      (e.target as HTMLElement).getAttribute?.('type') !== 'search'
    ) {
      e.preventDefault();
      for (const m of this.popupMembers()) p.selected.add(m.key);
      this.host.requestUpdate();
      return;
    }
    if (e.key === 'Tab') {
      const items = [
        ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
          '.popup input, .popup select, .popup button',
        ) ?? []),
      ].filter((x) => !x.hasAttribute('disabled'));
      const first = items[0];
      const last = items[items.length - 1];
      let at: Element | null | undefined;
      try {
        at = this.host.shadowRoot?.activeElement;
      } catch {
        at = undefined;
      }
      if (e.shiftKey && at === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  }

  openFilter(field: string): void {
    const existing = this.host.fieldFilters.get(field);
    const members = this.host.fieldMembers(field);
    const key = (v: unknown) =>
      members.find((m) => m.value === v || String(m.value) === String(v))?.key;
    const selected = new Set(members.map((m) => m.key));
    if (existing)
      for (const v of existing.values) {
        const k = key(v);
        if (k === undefined) continue;
        if (existing.type === 'exclude') selected.delete(k);
      }
    if (existing?.type === 'include') {
      selected.clear();
      for (const v of existing.values) {
        const k = key(v);
        if (k !== undefined) selected.add(k);
      }
    }
    let active: Element | null | undefined;
    try {
      active = this.host.shadowRoot?.activeElement;
    } catch {
      active = undefined;
    }
    this.popupReturn = active instanceof HTMLElement ? active : undefined;
    void this.host.updateComplete.then(() => {
      void this.host.updateComplete.then(() =>
        this.host.shadowRoot
          ?.querySelector<HTMLElement>(
            '.popup .popup-search, .popup input, .popup select',
          )
          ?.focus(),
      );
    });
    this.popup = {
      field,
      type: existing?.type ?? 'include',
      selected,
      query: '',
      scroll: 0,
    };
    this.host.requestUpdate();
  }

  popupMembers(): { key: string; label: string; value: unknown }[] {
    const p = this.popup;
    if (!p) return [];
    const q = p.query.trim().toLowerCase();
    const all = this.host.fieldMembers(p.field);
    const starts =
      this.host.fieldList?.filterPopup?.searchMode === 'startsWith';
    return q
      ? all.filter((m) =>
          starts
            ? m.label.toLowerCase().startsWith(q)
            : m.label.toLowerCase().includes(q),
        )
      : all;
  }

  private renderFormFilter(
    p: NonNullable<PivotLayoutController['popup']>,
  ): TemplateResult {
    const input = (
      field: 'value' | 'valueTo' | 'count' | 'dateFrom' | 'dateTo',
      label: string,
      type: string,
    ) =>
      html`<label
        >${label}
        <input
          type=${type}
          data-field=${field}
          .value=${p[field] ?? ''}
          @input=${(e: Event) => {
            p[field] = (e.target as HTMLInputElement).value;
            this.host.requestUpdate();
          }}
      /></label>`;
    const select = (
      field: 'operator' | 'direction' | 'ties',
      label: string,
      options: readonly string[],
      current: string,
    ) =>
      html`<label
        >${label}
        <select
          data-field=${field}
          @change=${(e: Event) => {
            (p as Record<string, unknown>)[field] = (
              e.target as HTMLSelectElement
            ).value;
            this.host.requestUpdate();
          }}
        >
          ${options.map(
            (o) =>
              html`<option value=${o} ?selected=${current === o}>${o}</option>`,
          )}
        </select></label
      >`;
    if (p.mode === 'topN')
      return html`${select(
        'direction',
        this.t('filter.direction'),
        ['top', 'bottom'],
        p.direction ?? 'top',
      )}${input('count', this.t('filter.count'), 'number')}${select(
        'ties',
        this.t('filter.ties'),
        ['strict', 'includeTies'],
        p.ties ?? 'strict',
      )}`;
    if (p.mode === 'date') {
      const op = p.operator ?? 'between';
      return html`${select(
        'operator',
        this.t('filter.operator'),
        ['between', 'before', 'after', 'equals'],
        op,
      )}${input('dateFrom', this.t('filter.from'), 'date')}${op === 'between'
        ? input('dateTo', this.t('filter.dateTo'), 'date')
        : nothing}`;
    }
    const op = p.operator ?? 'greaterThan';
    return html`${select(
      'operator',
      this.t('filter.operator'),
      [
        'equals',
        'notEquals',
        'greaterThan',
        'greaterOrEqual',
        'lessThan',
        'lessOrEqual',
        'between',
        'notBetween',
      ],
      op,
    )}${input('value', this.t('filter.value'), 'number')}${op === 'between' ||
    op === 'notBetween'
      ? input('valueTo', this.t('filter.valueTo'), 'number')
      : nothing}`;
  }

  /** The filter described by the value, top N or date form, or undefined when invalid. */
  private buildFormFilter(
    p: NonNullable<PivotLayoutController['popup']>,
  ): Record<string, unknown> | undefined {
    if (p.mode === 'topN') {
      const count = Number(p.count);
      if (p.count === undefined || p.count.trim() === '' || !(count >= 0))
        return undefined;
      return {
        type: 'topN',
        direction: p.direction ?? 'top',
        count: Math.floor(count),
        tiePolicy: p.ties ?? 'strict',
      };
    }
    if (p.mode === 'date') {
      const op = p.operator ?? 'between';
      const from = p.dateFrom?.trim();
      const to = p.dateTo?.trim();
      if (!from || (op === 'between' && !to)) return undefined;
      return {
        type: 'date',
        operator: op,
        from,
        ...(op === 'between' ? { to } : {}),
      };
    }
    const value = Number(p.value);
    if (p.value === undefined || p.value.trim() === '' || Number.isNaN(value))
      return undefined;
    const op = p.operator ?? 'greaterThan';
    const between = op === 'between' || op === 'notBetween';
    const valueTo = Number(p.valueTo);
    if (between && (!p.valueTo?.trim() || Number.isNaN(valueTo)))
      return undefined;
    return {
      type: 'value',
      operator: op,
      value,
      ...(between ? { valueTo } : {}),
    };
  }

  applyFilter(): void {
    const p = this.popup;
    if (!p) return;
    if (p.mode === 'value' || p.mode === 'topN' || p.mode === 'date') {
      const f = this.buildFormFilter(p);
      if (!f) {
        p.error = this.t('filter.invalid');
        this.host.requestUpdate();
        return;
      }
      p.error = undefined;
      if (this.host.applyLabelFilter(p.field, f)) {
        this.popup = undefined;
        this.host.requestUpdate();
      }
      return;
    }
    if (p.mode === 'label') {
      const f = {
        type: 'label',
        operator: p.operator ?? 'contains',
        value: p.value ?? '',
        ...(p.valueTo !== undefined && p.valueTo !== ''
          ? { valueTo: p.valueTo }
          : {}),
      };
      if (!f.value) return;
      if (this.host.applyLabelFilter(p.field, f)) {
        this.popup = undefined;
        this.host.requestUpdate();
      }
      return;
    }
    p.error = undefined;
    const all = this.host.fieldMembers(p.field);
    const matched = this.popupMembers();
    const cfg = this.host.fieldList?.filterPopup;
    if (p.query.trim() && cfg?.addToSelection === false)
      p.selected = new Set(matched.map((m) => m.key));
    const checked = all
      .filter((m) => p.selected.has(m.key))
      .map((m) => m.value);
    const unchecked = all
      .filter((m) => !p.selected.has(m.key))
      .map((m) => m.value);
    if (!checked.length && all.length) {
      p.error = this.t('filter.empty');
      this.host.requestUpdate();
      return;
    }
    const next: WarPivotGridFieldFilter | undefined = !unchecked.length
      ? undefined
      : p.type === 'include'
        ? { type: 'include', values: checked }
        : { type: 'exclude', values: unchecked };
    const previous = this.host.fieldFilters.get(p.field);
    const event = new CustomEvent('war-field-filter-changing', {
      detail: { field: p.field, filter: next, previous },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    this.host.dispatchEvent(event);
    if (event.defaultPrevented) {
      this.popup = undefined;
      this.host.requestUpdate();
      return;
    }
    if (this.host.applyMemberFilter(p.field, next)) {
      this.host.dispatchEvent(
        new CustomEvent('war-field-filter-changed', {
          detail: { field: p.field, filter: next, previous },
          bubbles: true,
          composed: true,
        }),
      );
      this.popup = undefined;
      const back = this.popupReturn;
      void this.host.updateComplete.then(() => {
        back?.focus();
        this.host.announceMessage(
          this.host.a11yText('filterApplied', {
            field: this.captionOf(p.field),
            members: checked.length,
            rows: this.host.a11yRowCount(),
          }),
        );
      });
    }
    this.host.requestUpdate();
  }

  setFilter(
    field: string,
    filter: WarPivotGridFieldFilter | undefined,
    previous?: WarPivotGridFieldFilter,
  ): void {
    if (filter) this.host.fieldFilters.set(field, filter);
    else this.host.fieldFilters.delete(field);
    this.host.refilter();
    this.host.dispatchEvent(
      new CustomEvent('war-field-filter-changed', {
        detail: { field, filter, previous },
        bubbles: true,
        composed: true,
      }),
    );
  }

  clearFieldFilter(field: string): void {
    this.setFilter(field, undefined, this.host.fieldFilters.get(field));
    this.host.announceMessage(
      this.host.a11yText('filterCleared', { field: this.captionOf(field) }),
    );
  }

  // -------------------------------------------------------- value settings

  openValueSettings(id: string): void {
    const v = this.model.working.values.find((x) => x.id === id);
    if (!v) return;
    this.dialog = {
      id,
      summaryType: v.summaryType ?? 'sum',
      caption: v.caption ?? '',
    };
    this.host.requestUpdate();
  }

  applyValueSettings(): void {
    const d = this.dialog;
    if (!d) return;
    const v = this.model.working.values.find((x) => x.id === d.id);
    this.dialog = undefined;
    if (!v) return;
    const auto = this.t('value.autoCaption', {
      summary: d.summaryType,
      field: this.captionOf(v.field),
    });
    const custom =
      d.caption && d.caption !== auto && d.caption !== this.valueCaption(v);
    const patch: Partial<WarPivotGridValueItem> = {
      summaryType: d.summaryType,
    };
    if (custom) patch.caption = d.caption;
    else if (v.caption === undefined) delete patch.caption;
    this.model.updateValue(d.id, patch, 'api');
    this.host.dispatchEvent(
      new CustomEvent('war-value-field-settings-changed', {
        detail: {
          id: d.id,
          field: v.field,
          summaryType: d.summaryType,
          caption: custom ? d.caption : undefined,
        },
        bubbles: true,
        composed: true,
      }),
    );
    this.host.requestUpdate();
  }

  // ------------------------------------------------------------ rendering

  private chip(
    id: string,
    area: WarPivotGridArea,
    draggable: boolean,
    bar: boolean,
  ): TemplateResult {
    const w = this.model.working;
    const value = w.values.find((v) => v.id === id);
    const field = value?.field ?? id;
    const label = this.chipLabel(id);
    const grabbed = this.grab?.id === id;
    const filtered = this.host.fieldFilters.has(field);
    const rule = this.host.fieldDefMap.get(field);
    const fl = this.host.fieldList;
    return html`<li
      class="chip"
      part="chip"
      role="listitem"
      tabindex="0"
      draggable=${draggable ? 'true' : 'false'}
      data-id=${id}
      data-area=${area}
      ?data-grabbed=${grabbed}
      aria-description=${filtered ? 'Filtered' : nothing}
      aria-grabbed=${grabbed ? 'true' : nothing}
      @dragstart=${(e: DragEvent) => {
        if (!draggable) return e.preventDefault();
        this.dragStart(id);
      }}
      @dragend=${() => this.cancelDrag()}
      @keydown=${(e: KeyboardEvent) => this.onChipKey(e, id, area)}
      @click=${() => {
        if (bar)
          this.host.dispatchEvent(
            new CustomEvent('war-chip-click', {
              detail: { id, field, area },
              bubbles: true,
              composed: true,
            }),
          );
      }}
      @pointerdown=${(e: PointerEvent) => this.pointerDown(e, id, draggable)}
    >
      ${
        this.editing === field
          ? html`<input
              class="caption-input"
              aria-label=${this.t('caption.edit', { field: this.captionOf(field) })}
              .value=${this.captionOf(field)}
              @keydown=${(e: KeyboardEvent) => {
                e.stopPropagation();
                const input = e.target as HTMLInputElement;
                if (e.key === 'Enter') {
                  this.setCaption(field, input.value);
                  this.editing = undefined;
                  this.host.requestUpdate();
                } else if (e.key === 'Escape') {
                  this.editing = undefined;
                  this.host.requestUpdate();
                }
              }}
            />`
          : html`<span
              class="chip-label"
              @dblclick=${() => {
                if (fl?.allowCaptionEdit) {
                  this.editing = field;
                  this.host.requestUpdate();
                }
              }}
              >${label}</span
            >`
      }
      ${filtered ? html`<span class="filtered" aria-hidden="true" data-filtered>●</span>` : nothing}
      ${
        (area === 'filters' || area === 'rows' || area === 'columns') &&
        (!bar || this.host.groupingBar?.showFilterButton !== false)
          ? html`<button
              type="button"
              class="chip-button"
              data-action="filter"
              aria-label=${this.t('chip.filter', { field: this.captionOf(field) })}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.openFilter(field);
              }}
            >
              ▾
            </button>`
          : nothing
      }
      ${
        area === 'values'
          ? html`<button
              type="button"
              class="chip-button"
              data-action="settings"
              aria-label=${this.t('chip.settings', { field: label })}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.openValueSettings(id);
              }}
            >
              ⚙
            </button>`
          : nothing
      }
      ${
        rule?.allowRemove === false
          ? nothing
          : html`<button
              type="button"
              class="chip-button"
              data-action="remove"
              aria-label=${this.t('chip.remove', { field: label })}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.model.removeField(id, 'api');
              }}
            >
              ×
            </button>`
      }
    </li>`;
  }

  private pointerDown(e: PointerEvent, id: string, draggable: boolean): void {
    if (e.pointerType !== 'touch' || !draggable) return;
    clearTimeout(this.touchTimer);
    this.touchTimer = setTimeout(() => this.dragStart(id, true), 300);
  }

  private zone(
    area: WarPivotGridArea,
    bar: boolean,
    drops: boolean,
    draggable: boolean,
  ): TemplateResult {
    const ids = this.model.areaIds(area);
    const grabTarget = this.grab?.area === area ? this.grab.index : undefined;
    return html`<section
      class=${bar ? 'bar-zone' : 'zone'}
      part=${bar ? 'bar' : 'zone'}
      data-zone=${area}
      role="group"
      aria-label=${this.areaLabel(area)}
      ?data-grab-target=${grabTarget !== undefined}
      @dragover=${(e: DragEvent) => {
        if (drops && this.dragging) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => {
        if (!drops) return;
        e.preventDefault();
        const chip = (e.target as HTMLElement | null)?.closest<HTMLElement>(
          '[data-id]',
        );
        const index = chip ? ids.indexOf(chip.dataset['id'] ?? '') : ids.length;
        this.drop(area, index < 0 ? ids.length : index);
      }}
      @pointerup=${(e: PointerEvent) => {
        clearTimeout(this.touchTimer);
        if (drops && this.dragging?.touch) {
          const chip = (e.target as HTMLElement | null)?.closest<HTMLElement>(
            '[data-id]',
          );
          const index = chip
            ? ids.indexOf(chip.dataset['id'] ?? '')
            : ids.length;
          this.drop(area, index < 0 ? ids.length : index);
        }
      }}
    >
      ${bar ? nothing : html`<h4 class="zone-title">${this.areaLabel(area)}</h4>`}
      <ul class="chips" role="list" aria-label=${this.areaLabel(area)}>
        ${ids.map((id) => this.chip(id, area, draggable, bar))}
      </ul>
    </section>`;
  }

  /** The grouping bar above the grid. */
  renderGroupingBar(): TemplateResult | typeof nothing {
    const gb = this.host.groupingBar;
    if (!gb?.enabled) return nothing;
    const areas = gb.areas ?? PIVOT_AREAS;
    const drops =
      gb.allowDragDrop !== false && gb.acceptExternalDrops !== false;
    return html`<div
      class="grouping-bar"
      part="grouping-bar"
      role="toolbar"
      aria-label="Grouping bar"
    >
      ${areas.map((a) => this.zone(a, true, drops, gb.allowDragDrop !== false))}
    </div>`;
  }

  private treeRows(): TemplateResult {
    const fl = this.host.fieldList ?? {};
    const rows = this.visibleRows();
    const itemHeight = fl.itemHeight ?? 28;
    const viewport = fl.viewportHeight ?? 280;
    const win =
      fl.virtualization === false
        ? { start: 0, end: rows.length, before: 0, after: 0 }
        : windowRange(rows.length, itemHeight, this.treeScroll, viewport);
    const inLayout = new Set([
      ...this.model.working.rows,
      ...this.model.working.columns,
      ...this.model.working.filters,
      ...this.model.working.values.map((v) => v.field),
    ]);
    return html`<div
      class="tree"
      part="tree"
      role="tree"
      aria-label=${this.t('fieldList.tree')}
      @scroll=${(e: Event) => {
        this.treeScroll = (e.target as HTMLElement).scrollTop;
        this.host.requestUpdate();
      }}
    >
      <div
        class="spacer"
        style=${cssomStyle({ 'block-size': `${win.before}px` })}
      ></div>
      ${rows
        .slice(win.start, win.end)
        .map(({ node, depth, setSize, posInSet }) =>
          node.kind === 'folder'
            ? html`<div
                class="tree-item folder"
                role="treeitem"
                tabindex="0"
                data-folder=${node.id}
                aria-level=${depth + 1}
                aria-setsize=${setSize}
                aria-posinset=${posInSet}
                aria-expanded=${String(this.folderOpen(node.id))}
                data-depth=${Math.min(depth, 6)}
                @click=${() => this.toggleFolder(node.id)}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleFolder(node.id);
                  }
                }}
              >
                <span aria-hidden="true"
                  >${this.folderOpen(node.id) ? '▾' : '▸'}</span
                >
                ${node.label}
              </div>`
            : html`<div
                class="tree-item field"
                role="treeitem"
                tabindex="0"
                draggable=${fl.allowDragDrop === false ? 'false' : 'true'}
                data-field=${node.id}
                data-id=${node.id}
                aria-level=${depth + 1}
                aria-setsize=${setSize}
                aria-posinset=${posInSet}
                aria-selected=${String(inLayout.has(node.id))}
                data-depth=${Math.min(depth, 6)}
                @dragstart=${() => this.dragStart(node.id)}
                @dragend=${() => this.cancelDrag()}
                @keydown=${(e: KeyboardEvent) => this.onChipKey(e, node.id, undefined)}
                @pointerdown=${(e: PointerEvent) => this.pointerDown(e, node.id, fl.allowDragDrop !== false)}
              >
                <input
                  type="checkbox"
                  aria-label=${node.label}
                  .checked=${inLayout.has(node.id)}
                  @change=${(e: Event) => {
                    const on = (e.target as HTMLInputElement).checked;
                    if (on) {
                      const numeric =
                        this.host.fieldDefMap.get(node.id)?.dataType ===
                        'number';
                      this.moveField(
                        node.id,
                        numeric ? 'values' : 'rows',
                        undefined,
                        'api',
                      );
                    } else {
                      const v = this.model.working.values
                        .filter((x) => x.field === node.id)
                        .map((x) => x.id);
                      for (const id of [node.id, ...v])
                        if (this.model.fieldInfo(id))
                          this.model.removeField(id, 'api');
                    }
                  }}
                />
                ${node.label}
              </div>`,
        )}
      <div
        class="spacer"
        style=${cssomStyle({ 'block-size': `${win.after}px` })}
      ></div>
    </div>`;
  }

  /** The field list panel. */
  renderPanel(): TemplateResult | typeof nothing {
    const fl = this.host.fieldList;
    if (!fl?.enabled || !this.visible) return nothing;
    const variant = fl.layout ?? 'stacked';
    const w = this.model.working;
    const empty =
      !w.rows.length &&
      !w.columns.length &&
      !w.values.length &&
      !w.filters.length;
    return html`<aside
      class="field-list"
      part="field-list"
      role=${fl.mode === 'dialog' ? 'dialog' : 'complementary'}
      aria-label=${this.t('a11y.fieldList')}
      data-mode=${fl.mode ?? 'docked'}
      data-position=${fl.position ?? 'end'}
      data-layout=${variant}
      data-zone-grid=${fl.zoneGrid ?? '2x2'}
      style=${cssomStyle({ 'inline-size': (this.panelWidth ?? fl.width) ? `${this.panelWidth ?? fl.width}px` : undefined })}
    >
      <header class="panel-head">
        <h3>${this.t('fieldList.title')}</h3>
        <button
          type="button"
          data-action="close"
          aria-label=${this.t('fieldList.close')}
          @click=${() => this.hide()}
        >
          ×
        </button>
      </header>
      ${
        variant !== 'zonesOnly'
          ? html`${
              fl.search?.enabled !== false
                ? html`<input
                    type="search"
                    role="searchbox"
                    class="search"
                    aria-label=${this.t('fieldList.search')}
                    .value=${this.searchQuery}
                    @input=${(e: Event) => this.setSearch((e.target as HTMLInputElement).value)}
                  />`
                : nothing
            }${this.treeRows()}`
          : nothing
      }
      ${
        variant !== 'treeOnly'
          ? html`<div class="zones" part="zones">
              ${PIVOT_AREAS.map((a) => this.zone(a, false, fl.allowDragDrop !== false, fl.allowDragDrop !== false))}
              ${variant === 'zonesOnly' && empty ? html`<p class="hint">${this.t('fieldList.empty')}</p>` : nothing}
            </div>`
          : nothing
      }
      ${
        fl.resizable
          ? html`<div
              class="splitter"
              role="separator"
              tabindex="0"
              aria-orientation="vertical"
              aria-label=${this.t('fieldList.splitter')}
              aria-valuenow=${this.panelWidth ?? fl.width ?? 280}
              aria-valuemin="160"
              aria-valuemax="640"
              @keydown=${(e: KeyboardEvent) => {
                const now = this.panelWidth ?? fl.width ?? 280;
                const step =
                  e.key === 'ArrowLeft' ? -16 : e.key === 'ArrowRight' ? 16 : 0;
                if (!step) return;
                e.preventDefault();
                this.panelWidth = Math.min(640, Math.max(160, now + step));
                this.host.requestUpdate();
              }}
            ></div>`
          : nothing
      }
      ${this.message ? html`<p class="message" role="alert" aria-live="assertive">${this.message}</p>` : nothing}
      <footer class="panel-foot">
        ${
          fl.showUpdateModeToggle
            ? html`<label
                ><input
                  type="checkbox"
                  data-action="defer"
                  .checked=${fl.updateMode === 'deferred'}
                  @change=${(e: Event) => this.setUpdateMode((e.target as HTMLInputElement).checked ? 'deferred' : 'immediate')}
                />
                ${this.t('fieldList.defer')}</label
              >`
            : nothing
        }
        ${
          this.model.hasPending() || fl.updateMode === 'deferred'
            ? html`<button
                  type="button"
                  data-action="apply"
                  ?disabled=${!this.model.hasPending()}
                  @click=${() => this.model.applyPending()}
                >
                  ${this.t('fieldList.apply')}</button
                ><button
                  type="button"
                  data-action="discard"
                  ?disabled=${!this.model.hasPending()}
                  @click=${() => {
                    this.model.discardPending();
                    this.host.requestUpdate();
                  }}
                >
                  ${this.t('fieldList.discard')}
                </button>`
            : nothing
        }
        ${
          this.host.layoutHistory?.enabled
            ? html`<button
                  type="button"
                  data-action="undo"
                  ?disabled=${!this.model.canUndo()}
                  @click=${() => this.model.undo()}
                >
                  ${this.t('fieldList.undo')}</button
                ><button
                  type="button"
                  data-action="redo"
                  ?disabled=${!this.model.canRedo()}
                  @click=${() => this.model.redo()}
                >
                  ${this.t('fieldList.redo')}
                </button>`
            : nothing
        }
      </footer>
      ${
        this.confirming
          ? html`<div
              class="confirm"
              role="alertdialog"
              aria-label=${this.t('confirm.pending')}
            >
              <p>${this.t('confirm.pending')}</p>
              <button
                type="button"
                data-action="confirm-apply"
                @click=${() => this.resolveConfirm(true)}
              >
                ${this.t('fieldList.apply')}
              </button>
              <button
                type="button"
                data-action="confirm-discard"
                @click=${() => this.resolveConfirm(false)}
              >
                ${this.t('fieldList.discard')}
              </button>
            </div>`
          : nothing
      }
    </aside>`;
  }

  setUpdateMode(mode: 'immediate' | 'deferred'): void {
    const fl = this.host.fieldList;
    if (!fl) return;
    if (mode === 'immediate' && this.model.hasPending()) {
      this.confirming = true;
      return this.host.requestUpdate();
    }
    fl.updateMode = mode;
    this.host.requestUpdate();
  }

  private resolveConfirm(apply: boolean): void {
    this.confirming = false;
    if (apply) this.model.applyPending();
    else this.model.discardPending();
    if (this.host.fieldList) this.host.fieldList.updateMode = 'immediate';
    this.host.requestUpdate();
  }

  /** Popups, menus, dialogs and the live region. */
  renderOverlays(): TemplateResult {
    const p = this.popup;
    const members = p ? this.popupMembers() : [];
    const itemH = 28;
    const win = p
      ? windowRange(members.length, itemH, p.scroll, 224)
      : { start: 0, end: 0, before: 0, after: 0 };
    const d = this.dialog;
    const fl = this.host.fieldList;
    const w = this.model.working;
    const menuInfo = this.menu ? this.model.fieldInfo(this.menu.id) : undefined;
    return html`
      <div class="live" role="status" aria-live="polite" aria-atomic="true">
        ${this.announcement}
      </div>
      ${this.restoring ? html`<div class="restoring" role="status" aria-busy="true">${this.t('persist.loading')}</div>` : nothing}
      ${
        this.menu
          ? html`<div
              class="menu"
              role="menu"
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                  const id = this.menu?.id;
                  this.menu = undefined;
                  this.host.requestUpdate();
                  if (id)
                    void this.host.updateComplete.then(() =>
                      this.focusChip(id),
                    );
                }
              }}
            >
              ${PIVOT_AREAS.map(
                (a) =>
                  html`<button
                    type="button"
                    role="menuitem"
                    data-move=${a}
                    ?disabled=${!this.allowedIn(this.menu?.id ?? '', a)}
                    @click=${() => this.menuMove(a)}
                  >
                    ${this.t('menu.moveTo', { area: this.areaLabel(a) })}
                  </button>`,
              )}
              <button
                type="button"
                role="menuitem"
                data-shift="-1"
                ?disabled=${!menuInfo?.area || menuInfo.areaIndex === 0}
                @click=${() => this.menuShift(-1)}
              >
                ${this.t('menu.up')}
              </button>
              <button
                type="button"
                role="menuitem"
                data-shift="1"
                ?disabled=${!menuInfo?.area || menuInfo.areaIndex >= this.model.areaIds(menuInfo.area).length - 1}
                @click=${() => this.menuShift(1)}
              >
                ${this.t('menu.down')}
              </button>
              <button
                type="button"
                role="menuitem"
                data-remove
                ?disabled=${!menuInfo}
                @click=${() => this.menuRemove()}
              >
                ${this.t('menu.remove')}
              </button>
            </div>`
          : nothing
      }
      ${
        p
          ? html`<div
              class="popup"
              role="dialog"
              aria-modal="true"
              aria-label=${this.t('filter.title', { field: this.captionOf(p.field) })}
              @keydown=${(e: KeyboardEvent) => this.onPopupKey(e)}
            >
              <label
                >${this.t('filter.type')}
                <select
                  data-action="filter-type"
                  @change=${(e: Event) => {
                    const v = (e.target as HTMLSelectElement).value;
                    p.mode =
                      v === 'label' ||
                      v === 'value' ||
                      v === 'topN' ||
                      v === 'date'
                        ? v
                        : 'members';
                    p.operator =
                      p.mode === 'value'
                        ? 'greaterThan'
                        : p.mode === 'date'
                          ? 'between'
                          : 'contains';
                    p.error = undefined;
                    this.host.requestUpdate();
                  }}
                >
                  <option value="members" ?selected=${p.mode !== 'label'}>
                    Members
                  </option>
                  <option value="label" ?selected=${p.mode === 'label'}>
                    Label
                  </option>
                  <option value="value" ?selected=${p.mode === 'value'}>
                    Value
                  </option>
                  <option value="topN" ?selected=${p.mode === 'topN'}>
                    Top N
                  </option>
                  <option value="date" ?selected=${p.mode === 'date'}>
                    Date
                  </option>
                </select></label
              >
              ${
                p.mode === 'value' || p.mode === 'topN' || p.mode === 'date'
                  ? this.renderFormFilter(p)
                  : p.mode === 'label'
                  ? html`<label
                        >${this.t('filter.operator')}
                        <select
                          data-field="operator"
                          @change=${(e: Event) => {
                            p.operator = (e.target as HTMLSelectElement).value;
                            this.host.requestUpdate();
                          }}
                        >
                          ${[
                            'contains',
                            'notContains',
                            'beginsWith',
                            'notBeginsWith',
                            'endsWith',
                            'notEndsWith',
                            'equals',
                            'notEquals',
                            'between',
                            'notBetween',
                            'greaterThan',
                            'lessThan',
                          ].map(
                            (o) =>
                              html`<option
                                value=${o}
                                ?selected=${(p.operator ?? 'contains') === o}
                              >
                                ${o}
                              </option>`,
                          )}
                        </select></label
                      >
                      <label
                        >${this.t('filter.value')}
                        <input
                          type="text"
                          data-field="value"
                          .value=${p.value ?? ''}
                          @input=${(e: Event) => {
                            p.value = (e.target as HTMLInputElement).value;
                            this.host.requestUpdate();
                          }}
                      /></label>
                      ${
                        p.operator === 'between' || p.operator === 'notBetween'
                          ? html`<label
                              >${this.t('filter.valueTo')}
                              <input
                                type="text"
                                data-field="valueTo"
                                .value=${p.valueTo ?? ''}
                                @input=${(e: Event) => {
                                  p.valueTo = (
                                    e.target as HTMLInputElement
                                  ).value;
                                  this.host.requestUpdate();
                                }}
                            /></label>`
                          : nothing
                      }`
                  : html`
                      ${
                        fl?.filterPopup?.search === false
                          ? nothing
                          : html`<input
                              type="search"
                              class="popup-search"
                              aria-label=${this.t('filter.search')}
                              .value=${p.query}
                              @input=${(e: Event) => {
                                const text = (e.target as HTMLInputElement)
                                  .value;
                                clearTimeout(p.timer);
                                const delay =
                                  fl?.filterPopup?.searchDebounceMs ?? 0;
                                const run = () => {
                                  p.query = text;
                                  p.scroll = 0;
                                  this.host.dispatchEvent(
                                    new CustomEvent('war-member-search', {
                                      detail: {
                                        field: p.field,
                                        query: text,
                                        count: this.popupMembers().length,
                                      },
                                      bubbles: true,
                                      composed: true,
                                    }),
                                  );
                                  this.host.fetchPopupMembers(p.field, text);
                                  this.host.requestUpdate();
                                };
                                if (delay > 0) p.timer = setTimeout(run, delay);
                                else run();
                              }}
                            />`
                      }
                      <label
                        ><input
                          type="checkbox"
                          data-action="select-all"
                          .checked=${members.length > 0 && members.every((m) => p.selected.has(m.key))}
                          .indeterminate=${members.some((m) => p.selected.has(m.key)) && !members.every((m) => p.selected.has(m.key))}
                          @change=${(e: Event) => {
                            const on = (e.target as HTMLInputElement).checked;
                            for (const m of members)
                              if (on) p.selected.add(m.key);
                              else p.selected.delete(m.key);
                            this.host.requestUpdate();
                          }}
                        />
                        ${this.t('filter.selectAll')}</label
                      >
                      <div
                        class="members"
                        role="listbox"
                        aria-multiselectable="true"
                        @scroll=${(e: Event) => {
                          p.scroll = (e.target as HTMLElement).scrollTop;
                          this.host.requestUpdate();
                        }}
                      >
                        <div
                          class="spacer"
                          style=${cssomStyle({ 'block-size': `${win.before}px` })}
                        ></div>
                        ${members.slice(win.start, win.end).map(
                          (m, i) =>
                            html`<label
                              class="member"
                              role="option"
                              aria-selected=${String(p.selected.has(m.key))}
                              aria-posinset=${win.start + i + 1}
                              aria-setsize=${members.length}
                              ><input
                                type="checkbox"
                                data-member=${m.key}
                                .checked=${p.selected.has(m.key)}
                                @change=${(e: Event) => {
                                  if ((e.target as HTMLInputElement).checked)
                                    p.selected.add(m.key);
                                  else p.selected.delete(m.key);
                                  this.host.requestUpdate();
                                }}
                              />
                              ${m.label}</label
                            >`,
                        )}
                        <div
                          class="spacer"
                          style=${cssomStyle({ 'block-size': `${win.after}px` })}
                        ></div>
                      </div>
                      <label
                        ><input
                          type="radio"
                          name="ftype"
                          data-type="include"
                          .checked=${p.type === 'include'}
                          @change=${() => {
                            p.type = 'include';
                            this.host.requestUpdate();
                          }}
                        />
                        ${this.t('filter.include')}</label
                      >
                      <label
                        ><input
                          type="radio"
                          name="ftype"
                          data-type="exclude"
                          .checked=${p.type === 'exclude'}
                          @change=${() => {
                            p.type = 'exclude';
                            this.host.requestUpdate();
                          }}
                        />
                        ${this.t('filter.exclude')}</label
                      >
                    `
              }
              ${p.error ? html`<div class="popup-error" role="alert">${p.error}</div>` : nothing}
              <button
                type="button"
                data-action="filter-apply"
                ?disabled=${p.mode === 'label' && !(p.value ?? '').trim()}
                @click=${() => this.applyFilter()}
              >
                ${this.t('filter.apply')}
              </button>
              <button
                type="button"
                data-action="filter-clear"
                @click=${() => {
                  this.clearFieldFilter(p.field);
                  this.popup = undefined;
                  this.host.requestUpdate();
                }}
              >
                ${this.t('filter.clear')}
              </button>
              <button
                type="button"
                data-action="filter-cancel"
                @click=${() => {
                  this.popup = undefined;
                  this.host.requestUpdate();
                }}
              >
                ${this.t('filter.cancel')}
              </button>
            </div>`
          : nothing
      }
      ${
        d
          ? html`<div
              class="dialog"
              role="dialog"
              aria-label=${this.t('value.title', { field: this.chipLabel(d.id) })}
            >
              <label
                >${this.t('value.summary')}
                <select
                  data-field="summary"
                  @change=${(e: Event) => {
                    d.summaryType = (e.target as HTMLSelectElement).value;
                    this.host.requestUpdate();
                  }}
                >
                  ${(fl?.summaryTypes ?? dflt.summary).map((s) => html`<option value=${s} ?selected=${s === d.summaryType}>${s}</option>`)}
                </select></label
              >
              <label
                >${this.t('value.caption')}
                <input
                  type="text"
                  data-field="caption"
                  .value=${d.caption || this.t('value.autoCaption', { summary: d.summaryType, field: this.captionOf(w.values.find((v) => v.id === d.id)?.field ?? '') })}
                  @input=${(e: Event) => {
                    d.caption = (e.target as HTMLInputElement).value;
                  }}
                />
              </label>
              <button
                type="button"
                data-action="settings-apply"
                @click=${() => this.applyValueSettings()}
              >
                ${this.t('filter.apply')}
              </button>
              <button
                type="button"
                data-action="settings-cancel"
                @click=${() => {
                  this.dialog = undefined;
                  this.host.requestUpdate();
                }}
              >
                ${this.t('filter.cancel')}
              </button>
            </div>`
          : nothing
      }
    `;
  }

  dispose(): void {
    clearTimeout(this.searchTimer);
    clearTimeout(this.announceTimer);
    clearTimeout(this.saveTimer);
    clearTimeout(this.touchTimer);
  }
}
