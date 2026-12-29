import { getFeatureController } from '../../base/features.js';
import type { WarTreeNodeEditState } from './tree-view-edit-types.js';
import type { EditingFeature } from './tree-view-host.js';
import { TreeViewMoves } from './tree-view-moves.js';
import type { WarTreeItem } from './tree-view-types.js';

/** The methods that rename nodes; their code loads on use. */
export class TreeViewEditing extends TreeViewMoves {
  /** Opens the editor of a node; `false` when it is refused or unknown. */
  async startEditing(
    key: string,
    options?: { value?: string },
  ): Promise<boolean> {
    return (await this.#getEditor())?.start(key, options) ?? false;
  }

  /** Commits the open edit, or cancels it; `false` when it stays open. */
  async stopEditing(options?: { cancel?: boolean }): Promise<boolean> {
    return (await this.#getEditor())?.stop(options) ?? true;
  }

  /** Whether an editor is open, on any node or on this one. */
  isEditing(key?: string): boolean {
    const open = this.getEditingNodeId();
    return open !== null && (key === undefined || key === open);
  }

  getEditingNodeId(): string | null {
    return this.#getLoaded()?.getKey() ?? null;
  }

  /**
   * Adds a node first among the children of `parentKey` (`null` for the top
   * level) and, with `edit`, opens it to be named. Answers with its key.
   */
  async addNode(
    parentKey: string | null,
    data?: WarTreeItem,
    options: { edit?: boolean } = {},
  ): Promise<string | undefined> {
    const editor = await this.#getEditor();
    return editor?.addNode(parentKey, data, options.edit ?? false);
  }

  /** Whether a node added by `addNode` has not been saved yet. */
  isNewNode(key: string): boolean {
    return this.getNodeState(key).isNew;
  }

  /** Whether a node is flagged, being saved or failed to save. */
  getNodeState(key: string): WarTreeNodeEditState {
    return (
      this.#getLoaded()?.getNodeState(key) ?? {
        invalid: undefined,
        saveState: 'idle',
        saveError: undefined,
        isNew: false,
      }
    );
  }

  /** Sends a failed rename again. */
  retrySave(key: string): boolean {
    return this.#getLoaded()?.retrySave(key) ?? false;
  }

  /** Scrolls to a node and gives it the focus. */
  focusNode(key: string): Promise<boolean> {
    return this.reveal(key);
  }

  #getLoaded(): EditingFeature | undefined {
    return getFeatureController<EditingFeature>(this, 'editing');
  }

  async #getEditor(): Promise<EditingFeature | undefined> {
    if (!(await this.need('editing'))) return undefined;
    return this.#getLoaded();
  }
}
