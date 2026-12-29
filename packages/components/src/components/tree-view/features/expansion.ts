/** Opening and closing beyond the plain node (loaded with its options). */
import { css, html, nothing } from 'lit';
import { devWarn, isDevMode } from '../../../base/dev-warn.js';
import { computeDepth, type TreeViewRow } from '../tree-view-data.js';
import type {
  WarTreeBulkOptions,
  WarTreeDepthOptions,
  WarTreeExpandReason,
  WarTreeRevealOptions,
} from '../tree-view-expand-types.js';
import '../tree-view-expand-messages.js';
import type { ExpansionFeature, TreeViewHost } from '../tree-view-host.js';
import { treeViewMatchStyles } from '../tree-view-match-styles.js';
import { getScrollAnchor } from '../tree-view-expand-anchor.js';
import { handleDataUpdate, setManyOpen } from '../tree-view-expand-bulk.js';
import { Motion } from '../tree-view-expand-motion.js';
import { Persistence } from '../tree-view-expand-persist.js';
import { loadBranches, openRevealed } from '../tree-view-expand-reveal.js';
import { Search } from '../tree-view-expand-search.js';
import { SelectionFollower } from '../tree-view-expand-selection.js';

export const styles = css`
  ${treeViewMatchStyles}
  :host([data-hide-toggle]) [part='expander'] svg {
    visibility: hidden;
  }
  :host([data-toggle-size='small']) [part='expander'] svg {
    inline-size: 0.75rem;
    block-size: 0.75rem;
  }
  :host([data-toggle-size='large']) [part='expander'] svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  [part='expand-bar'] {
    display: flex;
    gap: 0.5rem;
    padding-block-end: 0.5rem;
  }
  [part='expand-action'] {
    min-block-size: 1.75rem;
  }
`;

/** Controls of a custom row act for themselves. */
const isControl = (event: Event) =>
  !!(event.target as Element).closest('button,input,select,textarea,label');

class Expansion implements ExpansionFeature {
  readonly #motion: Motion;
  readonly #search: Search;
  readonly #selection: SelectionFollower;
  readonly #persistence: Persistence;
  #reveals = 0;
  #pointer = '';
  #tap: { key: string; time: number } | undefined;

  constructor(private readonly host: TreeViewHost) {
    this.#motion = new Motion(host);
    this.#search = new Search(host);
    this.#selection = new SelectionFollower(host);
    this.#persistence = new Persistence(host);
    // Children that arrive under an open node move in too.
    host.addEventListener('war-load', (event) => {
      const { key } = (event as CustomEvent<{ key: string }>).detail;
      if (host.isExpanded(key)) void this.#motion.applyChange(key, true);
    });
    if (host.searchQuery) this.#search.handleQuery();
    void Promise.resolve().then(() => this.#selection.applySelection());
  }

  hostConnected(): void {
    this.#persistence.handleConnect();
  }

  hostDisconnected(): void {
    this.#search.handleDisconnect();
    this.#persistence.handleDisconnect();
  }

  willUpdate(changed: Map<PropertyKey, unknown>): void {
    this.#persistence.applySaved();
    if (changed.has('searchQuery') || changed.has('filterPredicate'))
      this.#search.handleQuery();
    if (changed.has('selectedKeys') || changed.has('autoExpandOnSelect'))
      void this.#selection.applySelection();
  }

  hostUpdated(): void {
    const { host } = this;
    host.toggleAttribute('data-hide-toggle', host.showToggle === false);
    if (host.toggleSize) host.dataset.toggleSize = host.toggleSize;
    if (host.indent !== undefined)
      host.style.setProperty('--war-tree-view-indent', `${host.indent}px`);
    this.#persistence.handleChange();
  }

  getRows(rows: readonly TreeViewRow[]) {
    return this.#motion.getRows(rows);
  }

  isClosing(key: string): boolean {
    return this.#motion.isClosing(key);
  }

  prepareChange(key: string, open: boolean): void {
    this.#motion.prepareChange(key, open);
  }

  applyChange(key: string, open: boolean, reason: WarTreeExpandReason): void {
    if (reason !== 'selection') this.#selection.handleChoice(key);
    if (reason !== 'search' && reason !== 'selection')
      this.#search.handleChoice(key, open);
    void this.#motion.applyChange(key, open);
  }

  applyAll(open: boolean, options: number | WarTreeBulkOptions): void {
    const { host } = this;
    const given = typeof options === 'number' ? {} : options;
    const depth = typeof options === 'number' ? options : Infinity;
    if (open && given.includeUnloaded) return void this.loadAll(given);
    const model = host.data.model;
    const restoreScroll = getScrollAnchor(host);
    const isChanged = setManyOpen(
      host,
      (node) => {
        if (!open) return false;
        return node.level < depth && !model.isLazy(node) ? true : undefined;
      },
      open ? 'expandAll' : 'collapseAll',
      given,
    );
    if (isChanged) void restoreScroll();
    if (isChanged && depth === Infinity)
      host.announce(
        host.message(open ? 'treeView.allExpanded' : 'treeView.allCollapsed'),
      );
  }

  /** `expandAll` with `includeUnloaded`: loads first, then opens in one go. */
  async loadAll(options: WarTreeBulkOptions): Promise<void> {
    await loadBranches(this.host, options);
    this.applyAll(true, { ...options, includeUnloaded: false });
  }

  applyDepth(depth: number, options: WarTreeDepthOptions): void {
    const { host } = this;
    const level = computeDepth(depth);
    if (level !== depth)
      devWarn('war-tree-view', 'a depth must be a whole number.');
    const open = () => {
      const model = host.data.model;
      const isAdditive = options.mode === 'additive';
      const restoreScroll = getScrollAnchor(host);
      setManyOpen(
        host,
        (node) => {
          if (node.level >= level) return isAdditive ? undefined : false;
          return model.isLazy(node) ? undefined : true;
        },
        'expandToDepth',
        options,
      );
      void restoreScroll();
      host.announce(host.message('treeView.expandedTo', { level }));
    };
    if (options.includeUnloaded)
      void loadBranches(host, options, level).then(open);
    else open();
  }

  applyData(before: Parameters<typeof handleDataUpdate>[1]): void {
    handleDataUpdate(this.host, before);
    void this.#selection.applySelection();
    if (this.host.searchQuery) this.#search.handleQuery();
  }

  openPath(key: string, options: WarTreeRevealOptions) {
    const turn = ++this.#reveals;
    return openRevealed(this.host, key, options, () => turn !== this.#reveals);
  }

  handleClear(): void {
    this.#persistence.handleClear();
  }

  handleCheck(): void {
    const { host } = this;
    const depth = host.defaultExpandDepth;
    if (!isDevMode()) return;
    if (computeDepth(depth) !== depth)
      devWarn('war-tree-view', 'defaultExpandDepth must be a whole number.');
    if (host.loadChildren) return;
    for (const key of host.defaultExpandedKeys ?? [])
      if (!host.data.model.getNode(String(key)))
        devWarn('war-tree-view', `no node with the key "${String(key)}".`);
  }

  getRange(label: string) {
    return this.#search.getRange(label);
  }

  #getTrigger() {
    const { host } = this;
    return host.expandTrigger ?? (host.expandOnClick ? 'click' : undefined);
  }

  handleTrigger(row: TreeViewRow, reason: WarTreeExpandReason): void {
    const { host } = this;
    if (row.expanded && host.collapseOnTriggerWhenExpanded === false) return;
    if (!host.data.isDisabled(row.node))
      host.setOpen(row.key, !row.expanded, reason);
  }

  keepsSelection(row: TreeViewRow, event: MouseEvent): boolean {
    return (
      row.expandable &&
      !isControl(event) &&
      this.host.selectOnExpandClick === false &&
      this.#getTrigger() === 'click'
    );
  }

  handleRowClick(row: TreeViewRow, event: MouseEvent): boolean {
    const mode = this.#getTrigger();
    this.#pointer = (event as PointerEvent).pointerType ?? '';
    if (!mode) return false;
    if (!row.expandable || isControl(event)) return true;
    if (mode === 'click') this.handleTrigger(row, 'click');
    else if (mode === 'doubleClick' && this.#pointer === 'touch')
      this.#handleTap(row);
    return true;
  }

  /** Two taps on one node within the interval. */
  #handleTap(row: TreeViewRow): void {
    const last = this.#tap;
    const time = Date.now();
    const isSecond =
      last?.key === row.key &&
      time - last.time <= (this.host.doubleTapInterval ?? 300);
    this.#tap = isSecond ? undefined : { key: row.key, time };
    if (isSecond) this.handleTrigger(row, 'doubleClick');
  }

  handleDoubleClick(row: TreeViewRow, event: MouseEvent): boolean {
    const mode = this.#getTrigger();
    if (!mode) return false;
    // A double tap has been taken care of by the clicks.
    if (
      mode === 'doubleClick' &&
      this.#pointer !== 'touch' &&
      !isControl(event)
    )
      this.handleTrigger(row, 'doubleClick');
    return true;
  }

  renderBar(): unknown {
    const { host } = this;
    if (!host.showExpandAllButtons) return nothing;
    return html`<div part="expand-bar">
      ${[true, false].map(
        (open) =>
          html`<button
            part="expand-action"
            type="button"
            ?disabled=${host.disabled}
            @click=${() => this.applyAll(open, {})}
          >
            ${host.message(
              open ? 'treeView.expandAll' : 'treeView.collapseAll',
            )}
          </button>`,
      )}
    </div>`;
  }
}

/** Creates the opening behaviour of one tree. */
export function createController(host: TreeViewHost): ExpansionFeature {
  return new Expansion(host);
}
