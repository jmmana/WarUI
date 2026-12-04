/** A reversible command. `payload` carries what the engine's handlers need. */
export interface HistoryCommand<TPayload = unknown> {
  readonly type: string;
  readonly payload: TPayload;
}

/** Inverse registration. `undo` and `redo` return false when the target no longer exists. */
export interface HistoryHandler<TPayload = unknown> {
  undo(payload: TPayload): boolean | void;
  redo(payload: TPayload): boolean | void;
  /** Query commands (sort, filter) are recorded only when includeQuery is on. */
  readonly category?: 'data' | 'query';
}

export interface HistoryChange {
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly size: number;
  /** Text for a polite live region, set after undo and redo. */
  readonly announcement?: string;
}

export interface HistoryOptions {
  /** Maximum number of entries. 0 disables history. Defaults to 100. */
  readonly limit?: number;
  readonly includeQuery?: boolean;
}

export interface HistoryKeyEvent {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  /** True when focus is inside a cell editor or text input. */
  readonly inEditor?: boolean;
}

export interface HistoryEngine {
  /** Registers the inverse for a command type. Unregistered types are never recorded. */
  register<TPayload>(type: string, handler: HistoryHandler<TPayload>): void;
  /** Records a command. Returns false when it was excluded. */
  record<TPayload>(type: string, payload: TPayload): boolean;
  /** Everything recorded inside one batch becomes one entry. */
  batch(run: () => void): void;
  /** Starts a new entry boundary so following commands are not merged. */
  historyCheckpoint(): void;
  undo(): boolean;
  redo(): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  /** Entry sizes, oldest first. */
  getEntries(): readonly { readonly commands: number }[];
  /** Types that were offered but excluded because they have no registered inverse. */
  getExcludedTypes(): readonly string[];
  setIncludeQuery(include: boolean): void;
  /** Clears history, for example after a data source swap. */
  clear(): void;
  /** Handles Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z. Returns true when handled. */
  handleKeydown(event: HistoryKeyEvent): boolean;
  on(listener: (change: HistoryChange) => void): () => void;
}

export function createHistoryEngine(
  options: HistoryOptions = {},
): HistoryEngine {
  const limit = Math.max(0, options.limit ?? 100);
  let includeQuery = options.includeQuery ?? true;
  const handlers = new Map<string, HistoryHandler<never>>();
  const excluded = new Set<string>();
  let undoStack: HistoryCommand[][] = [];
  let redoStack: HistoryCommand[][] = [];
  let open: HistoryCommand[] | undefined;
  let depth = 0;
  const listeners = new Set<(change: HistoryChange) => void>();

  const emit = (announcement?: string) => {
    const change: HistoryChange = {
      canUndo: undoStack.length > 0,
      canRedo: redoStack.length > 0,
      size: undoStack.length,
      ...(announcement !== undefined && { announcement }),
    };
    for (const listener of [...listeners]) listener(change);
  };
  const push = (entry: HistoryCommand[]) => {
    undoStack.push(entry);
    while (undoStack.length > limit) undoStack.shift();
    redoStack = [];
  };
  const run = (entry: HistoryCommand[], direction: 'undo' | 'redo'): number => {
    let applied = 0;
    const ordered = direction === 'undo' ? [...entry].reverse() : entry;
    for (const command of ordered) {
      const handler = handlers.get(command.type) as
        HistoryHandler<unknown> | undefined;
      // A handler returning false means its target is gone (e.g. row deleted); skip it.
      if (handler && handler[direction](command.payload) !== false) applied++;
    }
    return applied;
  };

  const engine: HistoryEngine = {
    register(type, handler) {
      handlers.set(type, handler as HistoryHandler<never>);
      excluded.delete(type);
    },
    record(type, payload) {
      const handler = handlers.get(type);
      if (limit === 0) return false;
      if (!handler) {
        excluded.add(type);
        return false;
      }
      if (handler.category === 'query' && !includeQuery) return false;
      const command = { type, payload };
      if (depth > 0) {
        (open ??= []).push(command);
      } else {
        push([command]);
        emit();
      }
      return true;
    },
    batch(fn) {
      depth++;
      try {
        fn();
      } finally {
        depth--;
        if (depth === 0 && open) {
          const entry = open;
          open = undefined;
          push(entry);
          emit();
        }
      }
    },
    historyCheckpoint() {
      // Commands outside a batch are already one entry each; only an open batch is closed.
      if (depth === 0 && open) {
        push(open);
        open = undefined;
        emit();
      }
    },
    undo() {
      const entry = undoStack.pop();
      if (!entry) return false;
      const applied = run(entry, 'undo');
      redoStack.push(entry);
      emit(`Undid ${applied} change${applied === 1 ? '' : 's'}`);
      return true;
    },
    redo() {
      const entry = redoStack.pop();
      if (!entry) return false;
      const applied = run(entry, 'redo');
      undoStack.push(entry);
      emit(`Redid ${applied} change${applied === 1 ? '' : 's'}`);
      return true;
    },
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    getEntries: () => undoStack.map((entry) => ({ commands: entry.length })),
    getExcludedTypes: () => [...excluded],
    setIncludeQuery(include) {
      includeQuery = include;
    },
    clear() {
      undoStack = [];
      redoStack = [];
      emit();
    },
    handleKeydown(event) {
      if (event.inEditor || !(event.ctrlKey || event.metaKey)) return false;
      const key = event.key.toLowerCase();
      if (key === 'z') return event.shiftKey ? engine.redo() : engine.undo();
      if (key === 'y' && event.ctrlKey) return engine.redo();
      return false;
    },
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return engine;
}
