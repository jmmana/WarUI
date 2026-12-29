/** Adding a node and opening it for its first name. */
import { TreeModel } from '../tree-grid/tree-model.js';
import { getSiblingNames } from './tree-view-edit-check.js';
import { getFreeName } from './tree-view-edit-rules.js';
import { setNodeValue } from './tree-view-edit-save.js';
import type { EditContext } from './tree-view-edit-session.js';
import type { WarTreeItem } from './tree-view-types.js';

/** New nodes until the server, or the application, has them. */
export class NewNodes {
  readonly #keys = new Set<string>();
  #count = 0;
  /** What had the focus when the node was asked for. */
  #invoker: HTMLElement | undefined;

  constructor(private readonly context: EditContext) {}

  has(key: string): boolean {
    return this.#keys.has(key);
  }

  confirm(key: string): void {
    this.#keys.delete(key);
  }

  /** Inserts first among the children of `parentKey` and answers with its key. */
  async add(
    parentKey: string | null,
    data: WarTreeItem = {},
  ): Promise<string | undefined> {
    const { host } = this.context;
    const { model } = host.data;
    const parent = parentKey === null ? undefined : model.getNode(parentKey);
    if (parentKey !== null && !parent) return undefined;
    this.#invoker = getFocusedElement(host);
    // Children not fetched yet would arrive on top of the new one.
    if (parent && model.isLazy(parent)) await model.loadNode(parent);
    let key = data[host.keyField] as string | number | undefined;
    while (key === undefined || model.getNode(String(key)))
      key = `war-new-${++this.#count}`;
    const row = {
      [host.labelField]: host.newNodeDefaultLabel,
      ...data,
      [host.keyField]: key,
    };
    TreeModel.upgrade(model).applyTransaction({
      add: [row],
      parentId: parent?.id ?? null,
      addIndex: 0,
    });
    this.#keys.add(String(key));
    if (parent) host.expand(parent.id);
    host.requestUpdate();
    await host.updateComplete;
    return String(key);
  }

  /** Cancelled: removed, or kept with a name that no sibling has. */
  drop(key: string, isFailure = false): void {
    const { context } = this;
    const { host } = context;
    const node = context.getNode(key);
    if (!node || !this.#keys.delete(key)) return;
    if (!isFailure && host.newNodeCancelAction === 'keep') {
      const name = String(host.data.rawLabel(node) || host.newNodeDefaultLabel);
      setNodeValue(
        context,
        key,
        getFreeName(name, getSiblingNames(context, key)),
      );
      return;
    }
    const detail = { nodeId: key, node: host.data.item(node) };
    const parent = node.parent;
    TreeModel.upgrade(host.data.model).applyTransaction({
      remove: [node.row],
    });
    host.requestUpdate();
    if (!isFailure) host.emitEvent('new-node-cancel', detail);
    if (this.#invoker?.isConnected) this.#invoker.focus();
    else if (parent) host.focusKey(parent.id);
  }
}

/** The focused element outside the tree, if the focus is not on a row. */
function getFocusedElement(host: HTMLElement): HTMLElement | undefined {
  const active = host.ownerDocument.activeElement as HTMLElement | null;
  if (!active || active === host || active === host.ownerDocument.body)
    return undefined;
  return active;
}
