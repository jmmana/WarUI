/** Opening the way to what is selected from outside the tree. */
import { devWarn } from '../../base/dev-warn.js';
import type { TreeViewHost } from './tree-view-host.js';
import { setManyOpen } from './tree-view-expand-bulk.js';
import { loadPath, openPath } from './tree-view-expand-reveal.js';

export class SelectionFollower {
  /** Nodes opened for a selection and not touched by the user since. */
  readonly #opened = new Set<string>();
  /** The last selection made in the tree itself. */
  #own = new Set<string>();
  #turn = 0;

  constructor(private readonly host: TreeViewHost) {
    host.addEventListener('war-selection-change', (event) => {
      const { selectedKeys } = (
        event as CustomEvent<{ selectedKeys: string[] }>
      ).detail;
      this.#own = new Set(selectedKeys);
    });
  }

  handleChoice(key: string): void {
    this.#opened.delete(key);
  }

  async applySelection(): Promise<void> {
    const { host } = this;
    const mode = host.autoExpandOnSelect;
    if (!mode || mode === 'none') return;
    const turn = ++this.#turn;
    const keys = (host.selectedKeys ?? []).map(String);
    const paths = await Promise.all(
      keys.map(async (key) => {
        const path = (await loadPath(host, key)) ?? [];
        const isSelf = mode === 'ancestorsAndSelf' && !this.#own.has(key);
        return isSelf ? [...path, key] : path;
      }),
    );
    if (turn !== this.#turn) return;
    if (host.collapsePreviousOnSelect) this.#closePrevious(paths.flat());
    for (const path of paths) {
      const opened = await openPath(
        host,
        path,
        'selection',
        () => turn !== this.#turn,
      );
      for (const key of opened.expandedKeys) this.#opened.add(key);
      if (opened.blockedAt)
        devWarn(
          'war-tree-view',
          `a selected node stays hidden under "${opened.blockedAt}".`,
        );
    }
  }

  #closePrevious(needed: readonly string[]): void {
    const keep = new Set(needed);
    const old = new Set([...this.#opened].filter((key) => !keep.has(key)));
    if (!old.size) return;
    setManyOpen(
      this.host,
      (node) => (old.has(node.id) ? false : undefined),
      'selection',
      {},
    );
    for (const key of old) this.#opened.delete(key);
  }
}
