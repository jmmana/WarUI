/** Checkboxes, their rules and their methods (loaded when `checkboxes` is set). */
import type { TreeNode, TreeViewRow } from '../tree-view-data.js';
import type { ChecksFeature, TreeViewHost } from '../tree-view-host.js';
import type {
  WarTreeCheckDetail,
  WarTreeCheckOptions,
  WarTreeCheckStrategy,
  WarTreeItem,
} from '../tree-view-types.js';
import { applyAll, applyInverted } from '../tree-view-check-bulk.js';
import { CheckModel, emitCheckWarning } from '../tree-view-check-model.js';
import { renderRadioGroups, renderRowCheck } from '../tree-view-check-view.js';

export { styles } from '../tree-view-check-view.js';

type Source = WarTreeCheckDetail['source'];
type Action = WarTreeCheckDetail['action'];

class Checks implements ChecksFeature {
  #model: CheckModel;
  #revision = -1;
  #applied: readonly string[] | undefined;
  /** Keys asked for whose nodes have not been loaded yet. */
  #pending: string[] = [];
  #isSeeded = false;
  #isControlled = false;
  #mode: string | undefined;

  constructor(private readonly host: TreeViewHost) {
    this.#model = new CheckModel(host);
  }

  /** Follows the data, the mode and the controlled or default checks. */
  #sync(): CheckModel {
    const { host } = this;
    const data = host.data.model;
    const model = this.#model;
    const isNew = data.rev !== this.#revision;
    if (isNew) {
      this.#revision = data.rev;
      model.resetCache();
    }
    this.#syncMode();
    const controlled = host.checkedKeys;
    if (!this.#isSeeded) {
      if (!data.roots.length) return model;
      this.#applySeed(controlled);
    } else if (controlled) {
      if (!this.#isControlled)
        emitCheckWarning('the tree became controlled (checkedKeys was set).');
      this.#isControlled = true;
      if (isNew || controlled !== this.#applied) this.#applyControlled();
    } else {
      this.#isControlled = false;
      if (isNew) this.#applyPending();
    }
    return model;
  }

  #syncMode(): void {
    const mode = this.host.checkMode;
    if (mode === this.#mode) return;
    const isSwitch = this.#mode !== undefined;
    this.#mode = mode;
    this.#model.resetCache();
    if (!isSwitch || !this.host.reconcileOnModeChange) return;
    if (mode === 'cascade') this.#model.applyReconcile();
    else if (mode === 'radio') {
      const keys = [...this.#model.checked];
      this.#model.checked.clear();
      this.#model.applyKeys(keys);
    }
  }

  /** The first checks, once there are nodes. */
  #applySeed(controlled: readonly string[] | undefined): void {
    this.#isSeeded = true;
    this.#isControlled = !!controlled;
    const { defaultCheckedKeys } = this.host;
    if (controlled) {
      if (defaultCheckedKeys)
        emitCheckWarning('checkedKeys wins over defaultCheckedKeys.');
      return this.#applyControlled();
    }
    const model = this.#model;
    const unknown = model.applyKeys(defaultCheckedKeys ?? []);
    for (const node of model.getNodes())
      if (this.host.data.item(node).checked === true) model.applyKey(node);
    this.#pending = this.#getRetained(unknown);
    model.resetCache();
  }

  #applyControlled(): void {
    this.#applied = this.host.checkedKeys;
    this.#model.checked.clear();
    this.#pending = this.#getRetained(
      this.#model.applyKeys(this.#applied ?? []),
    );
  }

  /** Keys without a node wait for a loader; without one they are dropped. */
  #getRetained(unknown: string[]): string[] {
    if (this.host.loadChildren) return unknown;
    if (unknown.length)
      emitCheckWarning(`no node has the key ${unknown.join(', ')}.`);
    return [];
  }

  #applyPending(): void {
    this.#pending = this.#pending.filter((key) => {
      const node = this.#model.getNode(key);
      if (node) this.#model.applyKey(node);
      return !node;
    });
    this.#model.resetCache();
  }

  /** The state up to date with properties that may not be drawn yet. */
  #getModel(): CheckModel {
    const model = this.#sync();
    model.resetCache();
    return model;
  }

  /** Whether several nodes can be checked at once. */
  isMultiple(): boolean {
    const model = this.#sync();
    return (
      this.host.checkMode !== 'radio' &&
      model.getNodes().some((node) => model.isCheckable(node))
    );
  }

  getRowCheck(row: TreeViewRow) {
    return renderRowCheck(this.host, this.#sync(), row);
  }

  renderGroups(
    rows: readonly TreeViewRow[],
    render: (row: TreeViewRow) => unknown,
  ): unknown {
    return renderRadioGroups(this.host, rows, render);
  }

  checkedKeys(strategy?: WarTreeCheckStrategy): string[] {
    const model = this.#getModel();
    const nodes = model.computeOutput(strategy ?? this.host.checkStrategy);
    return [...nodes.map((node) => node.id), ...this.#pending];
  }

  getCheckedNodes(strategy?: WarTreeCheckStrategy): WarTreeItem[] {
    return this.#getModel()
      .computeOutput(strategy ?? this.host.checkStrategy)
      .map((node) => this.host.data.item(node));
  }

  getIndeterminateKeys(): string[] {
    return this.#getModel().getMixedKeys();
  }

  getPendingKeys(): string[] {
    return this.#getModel().getPendingKeys();
  }

  /** The user's toggle; `isAlone` leaves the descendants as they are. */
  toggle(key: string, isAlone = false): void {
    const model = this.#getModel();
    const node = model.getNode(key);
    const { data } = this.host;
    if (!node || this.host.disabled || data.isDisabled(node)) return;
    if (!model.isCheckable(node) || model.isLocked(node)) return;
    // Only in `down` can a parent be checked without its descendants.
    const cascade = !isAlone || this.host.checkMode !== 'down';
    const isOn = model.isNextOn(node, cascade);
    const isRadio = this.host.checkMode === 'radio';
    if (!isOn && isRadio && !this.host.radioDeselect) return;
    this.#applyChange('user', isOn ? 'check' : 'uncheck', node, () =>
      model.setNode(node, isOn, cascade),
    );
  }

  /** Writes, reports once and, in a controlled tree, takes the change back. */
  #applyChange(
    source: Source,
    action: Action,
    node: TreeNode | undefined,
    apply: () => boolean,
  ): boolean {
    const { host } = this;
    const model = this.#model;
    const before = [...model.checked];
    const pending = this.#pending;
    if (!apply()) return false;
    const indeterminateKeys = model.getMixedKeys();
    const detail: WarTreeCheckDetail = {
      checkedKeys: this.checkedKeys(),
      mixedKeys: indeterminateKeys,
      indeterminateKeys,
      pendingKeys: model.getPendingKeys(),
      key: node?.id,
      item: node && host.data.item(node),
      action,
      source,
    };
    if (host.checkedKeys) {
      model.checked.clear();
      for (const key of before) model.checked.add(key);
      this.#pending = pending;
      model.resetCache();
    } else if (source === 'api' && host.announceBulkChanges)
      host.announce(
        host.message('treeView.checkedItems', {
          count: model.computeOutput('all').length,
        }),
      );
    host.emitEvent('check-change', detail);
    host.requestUpdate();
    return true;
  }

  setChecked(
    keys: string | readonly string[],
    checked: boolean,
    { cascade = true, force = false }: WarTreeCheckOptions = {},
  ): string[] {
    const model = this.#getModel();
    if (typeof checked !== 'boolean') {
      emitCheckWarning('mixed is derived and cannot be set.');
      return this.checkedKeys();
    }
    const nodes: TreeNode[] = [];
    for (const key of [keys].flat()) {
      const node = model.getNode(String(key));
      if (node) nodes.push(node);
      else emitCheckWarning(`no node has the key ${key}.`);
    }
    const only = nodes.length === 1 ? nodes[0] : undefined;
    this.#applyChange('api', checked ? 'check' : 'uncheck', only, () =>
      nodes
        .map((node) => model.setNode(node, checked, cascade, force))
        .includes(true),
    );
    return this.checkedKeys();
  }

  toggleChecked(key: string, options: WarTreeCheckOptions = {}): string[] {
    const model = this.#getModel();
    const node = model.getNode(key);
    const isOn = node ? model.isNextOn(node, options.cascade !== false) : false;
    return this.setChecked(key, isOn, options);
  }

  setAll(checked: boolean, { force = false }: WarTreeCheckOptions = {}) {
    const model = this.#getModel();
    if (checked && this.host.checkMode === 'radio') {
      emitCheckWarning('a radio tree cannot check everything.');
      return this.checkedKeys();
    }
    this.#applyChange('api', checked ? 'check' : 'uncheck', undefined, () => {
      const isDropped = !checked && this.#pending.length > 0;
      if (isDropped) this.#pending = [];
      return applyAll(model, checked, force) || isDropped;
    });
    return this.checkedKeys();
  }

  setInverted({ force = false }: WarTreeCheckOptions = {}): string[] {
    const model = this.#getModel();
    if (this.host.checkMode === 'radio') {
      emitCheckWarning('a radio tree cannot be inverted.');
      return this.checkedKeys();
    }
    this.#applyChange('api', 'invert', undefined, () =>
      applyInverted(this.host, model, force),
    );
    return this.checkedKeys();
  }

  loaded(key: string): void {
    const model = this.#sync();
    model.applyLoaded(key);
    this.#applyPending();
  }

  reset(): void {
    this.#isSeeded = false;
    this.#pending = [];
    this.#model.checked.clear();
    this.#model.resetCache();
  }

  hostUpdate(): void {
    this.#model.resetCache();
  }
}

/** Creates the checks of one tree. */
export function createController(host: TreeViewHost): ChecksFeature {
  return new Checks(host);
}
