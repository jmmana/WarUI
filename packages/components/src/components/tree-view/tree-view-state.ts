import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { isDevMode } from '../../base/dev-warn.js';
import { getFeatureController, loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { TreeViewData, type TreeViewRow } from './tree-view-data.js';
import type { ChecksFeature, FilterFeature } from './tree-view-host.js';
import { TreeViewEditProperties } from './tree-view-edit-properties.js';
import { getNextSelection, type SelectGesture } from './tree-view-selection.js';
import type { WarTreeItem } from './tree-view-types.js';
import type {
  WarTreeDepthOptions,
  WarTreeRevealOptions,
  WarTreeRevealResult,
} from './tree-view-expand-types.js';

/** Expansion, selection and the methods an application calls. */
export class TreeViewState extends TreeViewEditProperties {
  /** @internal */
  readonly data = new TreeViewData({
    isNodeDisabled: (item) => this.isNodeDisabled?.(item) === true,
    changed: () => this.requestUpdate(),
    bound: () => {
      if (isDevMode()) this.handleWithExpansion((e) => e.handleCheck());
    },
    loaded: (key, count) => this.childrenArrived(key, count),
    failed: (key, error) => {
      this.emit('load-error', { key, error });
      this.announce(this.message('treeView.loadError'));
    },
  });

  protected ownSelection = new Set<string>();
  protected anchorKey: string | undefined;
  protected wantsFocus = false;
  protected hasFeatureFailed = false;

  readonly #live = new LiveRegionController(this);

  /** @internal Text of a message of the tree, in the current language. */
  message(key: string, values: Record<string, string | number> = {}): string {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    return lookupMessage(key, locale).replace(
      /\{(\w+)\}/g,
      (all, name: string) => String(values[name] ?? all),
    );
  }

  /** @internal Says something to screen readers. */
  announce(text: string): void {
    this.#live.announce(text);
  }

  /** @internal */
  emitEvent<T>(name: string, detail: T, cancelable = false): boolean {
    return this.emit(name, detail, { cancelable });
  }

  /** The keys that are selected now. */
  protected get selection(): ReadonlySet<string> {
    return this.selectedKeys
      ? new Set(this.selectedKeys.map(String))
      : this.ownSelection;
  }

  /** @internal The rows on show: the open ones, or the matches of the filter. */
  visibleRows(): readonly TreeViewRow[] {
    const filter = getFeatureController<FilterFeature>(this, 'filter');
    const rows = filter?.rows() ?? this.data.rows();
    return this.getExpansion()?.getRows(rows) ?? rows;
  }

  protected childrenArrived(key: string, count: number): void {
    getFeatureController<ChecksFeature>(this, 'checkboxes')?.loaded(key);
    this.data.loadExpanded();
    this.emit('load', { key, count });
    this.requestUpdate();
  }

  /** Loads an optional part; a failure shows a message with Retry. */
  protected async need(name: string): Promise<boolean> {
    const module = await loadFeature(this, name);
    if (module) return true;
    this.hasFeatureFailed = true;
    this.requestUpdate();
    return false;
  }

  /** Selects with a gesture of the user. */
  protected select(key: string, gesture: SelectGesture): void {
    const next = getNextSelection(
      this.selectionMode,
      this.selection,
      key,
      {
        rows: this.visibleRows(),
        anchor: this.anchorKey,
        canSelect: (row) => !this.disabled && !this.data.isDisabled(row.node),
      },
      gesture,
    );
    if (!gesture.range) this.anchorKey = key;
    if (next) this.commitSelection(next);
  }

  /** Reports a new selection and keeps it unless the application controls it. */
  protected commitSelection(keys: string[]): void {
    const items = keys.flatMap((key) => {
      const node = this.data.model.getNode(key);
      return node ? [this.data.item(node)] : [];
    });
    if (this.selectedKeys === undefined) this.ownSelection = new Set(keys);
    this.emit('selection-change', { selectedKeys: keys, items });
    this.requestUpdate();
  }

  /** The model, holding the data given so far, drawn or not. */
  protected get model() {
    // Methods work right after `items` is set, before the next update.
    if (this.data.sync(this) && this.expandedKeys)
      this.data.setExpandedKeys(this.expandedKeys);
    return this.data.model;
  }

  /** Opens the levels above `depth` and, unless `additive`, closes the rest. */
  expandToDepth(depth: number, options: WarTreeDepthOptions = {}): void {
    this.handleWithExpansion((e) => e.applyDepth(depth, options));
  }

  /** Opens the ancestors of a node, loading them if need be, and shows it. */
  async revealNode(
    key: string,
    options: WarTreeRevealOptions = {},
  ): Promise<WarTreeRevealResult> {
    return (await this.need('expansion'))
      ? this.getExpansion()!.openPath(key, options)
      : { found: false, expandedKeys: [] };
  }

  /** The keys of the ancestors of a node, from the root. */
  getAncestorKeys(key: string): string[] {
    return this.model.getAncestors(key).map((node) => node.id);
  }

  /** Forgets the state saved by `persistExpansion`. */
  clearPersistedExpansion(): void {
    this.handleWithExpansion((e) => e.handleClear());
  }

  /** The keys of the nodes whose children are loading. */
  get loadingKeys(): string[] {
    const keys: string[] = [];
    this.model.forEachNode((node) => {
      if (node.loadState === 'loading') keys.push(node.id);
    });
    return keys;
  }

  /** Loads again the children of a node that failed. */
  retryLoad(key: string): void {
    const node = this.model.getNode(key);
    if (node) void this.model.retryNodeLoad(node.id);
  }

  /** The same as `reload`. */
  reloadChildren(key: string): Promise<void> {
    return this.reload(key);
  }

  /** The data object with this key. */
  getItem(key: string): WarTreeItem | undefined {
    const node = this.model.getNode(key);
    return node && this.data.item(node);
  }

  /** The keys of the open nodes. */
  getExpandedKeys(): string[] {
    return [...this.model.expanded];
  }

  /** The keys of the selected nodes. */
  getSelectedKeys(): string[] {
    return [...this.selection];
  }

  /** Opens the ancestors of a node, scrolls to it and gives it the focus. */
  async reveal(key: string): Promise<boolean> {
    return (await this.revealNode(key, { focus: true })).found;
  }

  /** @internal Moves the roving focus to a row. */
  focusKey(key: string): void {
    this.focusedKey = key;
    this.wantsFocus = true;
    this.requestUpdate();
  }

  /** Drops the loaded children of a node and loads them again. */
  async reload(key: string): Promise<void> {
    const model = this.model;
    const node = model.getNode(key);
    if (!node) return;
    model.invalidateNode(key);
    if (model.expanded.has(node.id)) await model.loadNode(node);
  }

  /** Selects every node on show (multiple selection). */
  selectAll(): void {
    if (this.selectionMode !== 'multiple' || this.disabled) return;
    this.commitSelection(
      this.visibleRows()
        .filter((row) => !this.data.isDisabled(row.node))
        .map((row) => row.key),
    );
  }

  /** Selects nothing. */
  clearSelection(): void {
    this.anchorKey = undefined;
    this.commitSelection([]);
  }
}
