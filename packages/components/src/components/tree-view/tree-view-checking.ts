import { getFeatureController } from '../../base/features.js';
import type { ChecksFeature } from './tree-view-host.js';
import { TreeViewState } from './tree-view-state.js';
import type {
  WarTreeCheckOptions,
  WarTreeCheckStrategy,
  WarTreeItem,
} from './tree-view-types.js';

/** The check methods an application calls; each loads the code it needs. */
export class TreeViewChecking extends TreeViewState {
  /** @internal The checks, once their code is here. */
  protected getChecks(): ChecksFeature | undefined {
    return getFeatureController<ChecksFeature>(this, 'checkboxes');
  }

  async #handleChecks<T>(call: (checks: ChecksFeature) => T): Promise<T | []> {
    // Methods work right after `items` is set, before the next update.
    void this.model;
    // Once the code is here the check changes at once.
    const checks =
      this.getChecks() ??
      ((await this.need('checkboxes')) ? this.getChecks() : undefined);
    return checks ? call(checks) : [];
  }

  /** The mixed parents, as they are now (`[]` before the first check). */
  get indeterminateKeys(): string[] {
    return this.getChecks()?.getIndeterminateKeys() ?? [];
  }

  /** The checked nodes whose children are not loaded. */
  get pendingKeys(): string[] {
    return this.getChecks()?.getPendingKeys() ?? [];
  }

  /** The keys of the checked nodes, as `checkStrategy` or `strategy` says. */
  getCheckedKeys(strategy?: WarTreeCheckStrategy): Promise<string[]> {
    return this.#handleChecks((checks) => checks.checkedKeys(strategy));
  }

  /** The data of the checked nodes. */
  getCheckedNodes(strategy?: WarTreeCheckStrategy): Promise<WarTreeItem[]> {
    return this.#handleChecks((checks) => checks.getCheckedNodes(strategy));
  }

  /** The keys of the mixed parents. */
  getIndeterminateKeys(): Promise<string[]> {
    return this.#handleChecks((checks) => checks.getIndeterminateKeys());
  }

  /** Checks or unchecks nodes; returns the checked keys. */
  setChecked(
    keys: string | readonly string[],
    checked: boolean,
    options?: WarTreeCheckOptions,
  ): Promise<string[]> {
    return this.#handleChecks((c) => c.setChecked(keys, checked, options));
  }

  /** Toggles one node; returns the checked keys. */
  toggleChecked(key: string, options?: WarTreeCheckOptions): Promise<string[]> {
    return this.#handleChecks((c) => c.toggleChecked(key, options));
  }

  /** Checks or unchecks every node; returns the checked keys. */
  setAllChecked(
    checked: boolean,
    options?: WarTreeCheckOptions,
  ): Promise<string[]> {
    return this.#handleChecks((c) => c.setAll(checked, options));
  }

  /** Checks what is unchecked and the other way round. */
  toggleAllChecked(options?: WarTreeCheckOptions): Promise<string[]> {
    return this.#handleChecks((c) => c.setInverted(options));
  }
}
