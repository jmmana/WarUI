export interface RevealNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly lazy?: boolean;
}

export interface RevealOptions {
  readonly nodes: () => readonly RevealNode[];
  expand(id: string): void;
  loadChildren?(id: string): Promise<void>;
  scrollTo(id: string, position: 'top' | 'center'): void | Promise<void>;
  focus?(id: string): void;
  select?(id: string): void;
  isFiltered?(id: string): boolean;
  clearFilter?(): void;
}

export interface ScrollToItemOptions {
  readonly position?: 'top' | 'center';
  readonly focus?: boolean;
  readonly select?: boolean;
  readonly clearFilter?: boolean;
}

export type RevealRejection = 'missing' | 'filtered' | 'superseded';

export interface TreeReveal {
  /** Accepts an id or an index path such as [0, 2]. Rejects with a reason. */
  scrollToItem(
    itemOrPath: string | readonly number[],
    options?: ScrollToItemOptions,
  ): Promise<void>;
}

export function createTreeReveal(options: RevealOptions): TreeReveal {
  let ticket = 0;
  const reject = (reason: RevealRejection) => Promise.reject(new Error(reason));
  const resolvePath = (path: readonly number[]): string | null => {
    let parent: string | null = null;
    let found: string | null = null;
    for (const i of path) {
      const siblings = options.nodes().filter((n) => n.parentId === parent);
      const node = siblings[i];
      if (!node) return null;
      found = node.id;
      parent = node.id;
    }
    return found;
  };
  return {
    async scrollToItem(itemOrPath, opts = {}) {
      const mine = ++ticket;
      const id =
        typeof itemOrPath === 'string' ? itemOrPath : resolvePath(itemOrPath);
      const byId = new Map(options.nodes().map((n) => [n.id, n]));
      if (id === null || !byId.has(id)) return reject('missing');
      if (options.isFiltered?.(id)) {
        if (opts.clearFilter) options.clearFilter?.();
        else return reject('filtered');
      }
      const chain: string[] = [];
      for (
        let p = byId.get(id)!.parentId;
        p !== null;
        p = byId.get(p)!.parentId
      )
        chain.unshift(p);
      for (const ancestor of chain) {
        options.expand(ancestor);
        if (byId.get(ancestor)!.lazy) await options.loadChildren?.(ancestor);
        if (mine !== ticket) return reject('superseded');
      }
      await options.scrollTo(id, opts.position ?? 'top');
      if (mine !== ticket) return reject('superseded');
      if (opts.focus) options.focus?.(id);
      if (opts.select) options.select?.(id);
    },
  };
}
