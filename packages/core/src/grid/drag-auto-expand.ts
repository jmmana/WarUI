export interface DragAutoExpandOptions {
  readonly delay?: number;
  readonly collapseOnLeave?: boolean;
  readonly restoreOnCancel?: boolean;
  readonly isExpanded: (id: string) => boolean;
  readonly expand: (id: string) => void;
  readonly collapse: (id: string) => void;
  /** Lazy children load before the parent shows drop targets. */
  readonly loadChildren?: (id: string) => Promise<void>;
  readonly acceptsDrop?: (id: string) => boolean;
  /** Test seam. Defaults to setTimeout. */
  readonly schedule?: (fn: () => void, ms: number) => () => void;
}

export interface DragAutoExpand {
  hover(id: string | null): void;
  drop(): void;
  cancel(): void;
  /** Parents opened by the drag only. */
  readonly opened: () => readonly string[];
  readonly error: () => string | null;
  /** True once the parent is open and its children are loaded. */
  showsDropTargets(id: string): boolean;
}

export function createDragAutoExpand(
  options: DragAutoExpandOptions,
): DragAutoExpand {
  const delay = options.delay ?? 600;
  const schedule =
    options.schedule ??
    ((fn, ms) => {
      const t = setTimeout(fn, ms);
      return () => clearTimeout(t);
    });
  let opened: string[] = [];
  let ready = new Set<string>();
  let current: string | null = null;
  let cancelTimer: (() => void) | null = null;
  let error: string | null = null;
  const closeOpened = (except?: string) => {
    for (const id of opened)
      if (id !== except && options.collapseOnLeave) options.collapse(id);
    opened = options.collapseOnLeave
      ? opened.filter((id) => id === except)
      : opened;
  };
  return {
    opened: () => opened,
    error: () => error,
    showsDropTargets: (id) =>
      ready.has(id) || (options.isExpanded(id) && !opened.includes(id)),
    hover(id) {
      cancelTimer?.();
      cancelTimer = null;
      if (id !== current) closeOpened(id ?? undefined);
      current = id;
      if (
        id === null ||
        options.isExpanded(id) ||
        options.acceptsDrop?.(id) === false
      )
        return;
      cancelTimer = schedule(() => {
        options.expand(id);
        opened.push(id);
        const finish = () => ready.add(id);
        if (!options.loadChildren) return finish();
        options.loadChildren(id).then(finish, (e: unknown) => {
          error = e instanceof Error ? e.message : 'load failed';
          options.collapse(id);
          opened = opened.filter((x) => x !== id);
        });
      }, delay);
    },
    drop() {
      cancelTimer?.();
      opened = [];
      ready = new Set();
      current = null;
    },
    cancel() {
      cancelTimer?.();
      if (options.restoreOnCancel)
        for (const id of opened) options.collapse(id);
      opened = [];
      ready = new Set();
      current = null;
    },
  };
}
