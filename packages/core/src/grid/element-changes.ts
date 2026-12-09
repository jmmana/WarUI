/**
 * The `changes` property of `<war-grid>` (GRID-A15): pending changes, undo and
 * redo, validated paste, saving with rollback, retry and conflicts, and the
 * small panels that show them.
 */
import {
  createChangeStore,
  type ChangeStore,
  type ChangeStoreOptions,
  type GridHistoryEntry,
  type HistoryState,
  type PendingChange,
  type RowChangeState,
} from './change-store.js';
import {
  createChangeSync,
  type ConflictInfo,
  type ConflictResolution,
  type RowSyncState,
  type SaveResult,
  type TransactionLogEntry,
  type WarGridSyncOptions,
} from './change-sync.js';
import { parseClipboardTsv } from './clipboard-paste.js';
import type { WarGridTexts } from './element-texts.js';
import type { ElementValidation } from './element-validation.js';

type Row = Record<string, unknown>;

export type PastePolicy = 'reject' | 'valid' | 'flag';

export interface PasteCell {
  readonly rowId: string;
  readonly columnId: string;
  readonly text: string;
  readonly value: unknown;
  /** Why the cell is invalid. */
  readonly message: string | undefined;
}

export interface GridPastePreview {
  readonly cells: readonly PasteCell[];
  readonly invalid: readonly PasteCell[];
}

export interface PasteResult {
  readonly applied: number;
  readonly skipped: number;
  /** Invalid cells written and marked, under the `flag` policy. */
  readonly flagged: number;
}

export interface WarGridPasteOptions {
  /**
   * What an invalid cell does: `reject` (default) the whole block, apply only
   * the `valid` cells, or write everything and `flag` the errors. `ask` shows
   * the preview and lets the user choose.
   */
  readonly policy?: PastePolicy | 'ask';
  /** Return false to cancel, or a policy to use for this paste. */
  readonly beforeApply?: (
    preview: GridPastePreview,
  ) =>
    | PastePolicy
    | boolean
    | undefined
    | Promise<PastePolicy | boolean | undefined>;
  readonly onResult?: (result: PasteResult) => void;
  /** Async validators running at once. Defaults to 6. */
  readonly concurrency?: number;
}

export interface WarGridChangesOptions extends Omit<
  ChangeStoreOptions,
  'onChange' | 'onTrimmed'
> {
  /** Highlights changed cells and added rows. Defaults to true. */
  readonly indicator?: boolean;
  /** Bar with the change count, undo, redo, save and discard. */
  readonly controls?: boolean;
  /** List of undo steps under the grid. */
  readonly historyPanel?: boolean;
  /** Ctrl/Cmd+Z, Ctrl+Y and Shift+Cmd+Z. Defaults to true. */
  readonly keyboard?: boolean;
  /** Accepts pasted blocks. */
  readonly paste?: boolean | WarGridPasteOptions;
  readonly sync?: WarGridSyncOptions;
  /** Panel with the transaction log and its export; needs `sync.log`. */
  readonly logPanel?: boolean;
  readonly onHistoryChange?: (state: HistoryState) => void;
  readonly onHistoryTrimmed?: (dropped: readonly GridHistoryEntry[]) => void;
  readonly onChange?: (changes: readonly PendingChange[]) => void;
  /** An undo of saved data was refused because the server rows changed. */
  readonly onUndoBlocked?: (reasons: readonly ConflictInfo[]) => void;
}

/** `element.changesApi`. */
export interface WarGridChanges {
  getPendingChanges(): readonly PendingChange[];
  hasChanges(): boolean;
  getRowState(rowId: string): RowChangeState;
  setValues(rowId: string, values: Row, label?: string): boolean;
  addRow(row: Row, index?: number): void;
  removeRows(rowIds: readonly string[]): void;
  beginTransaction(): void;
  commitTransaction(): void;
  rollbackTransaction(): void;
  undo(): Promise<boolean>;
  redo(): Promise<boolean>;
  historyState(): HistoryState;
  getHistory(): readonly GridHistoryEntry[];
  beginHistoryGroup(label: string): void;
  endHistoryGroup(): void;
  paste(
    text: string,
    anchor?: { readonly rowId: string; readonly columnId: string },
  ): Promise<PasteResult>;
  save(request?: { readonly signal?: AbortSignal }): Promise<SaveResult>;
  cancelSave(): void;
  retryFailed(): Promise<SaveResult>;
  discardFailed(): void;
  rollbackRow(rowId: string): void;
  getRowSyncState(rowId: string): RowSyncState;
  getProgress(): {
    readonly done: number;
    readonly total: number;
    readonly running: boolean;
  };
  getConflicts(): readonly ConflictInfo[];
  resolveConflict(rowId: string, resolution: ConflictResolution): boolean;
  getTransactionLog(): readonly TransactionLogEntry[];
  exportTransactionLog(): string;
}

export interface ChangesHost {
  rows(): readonly Row[];
  setRows(rows: readonly Row[]): void;
  idOf(row: Row, index: number): string;
  /** Columns on screen, in order. */
  columns(): readonly {
    readonly id: string;
    readonly field: string;
    readonly header: string;
    readonly editable: boolean;
  }[];
  /** Row ids on screen, in order. */
  shownIds(): readonly string[];
  activeCell(): { rowId: string; columnId: string } | undefined;
  focus(rowId: string, columnId?: string): void;
  checking(): ElementValidation<Row> | undefined;
  redraw(): void;
  changed(changes: readonly PendingChange[], history: HistoryState): void;
  saveFailed(rowId: string, message: string): void;
}

const coerce = (
  text: string,
  sample: unknown,
): { value: unknown; message?: 'number' | 'boolean' } => {
  if (typeof sample === 'number') {
    const value = Number(text.trim());
    return text.trim() && Number.isFinite(value)
      ? { value }
      : { value: text, message: 'number' };
  }
  if (typeof sample === 'boolean') {
    const word = text.trim().toLowerCase();
    return word === 'true' || word === 'false'
      ? { value: word === 'true' }
      : { value: text, message: 'boolean' };
  }
  return { value: text };
};

let dialogs = 0;

/** Empties a live options object and fills it again, keeping its identity. */
const refill = (target: object, source: object) => {
  for (const key of Object.keys(target))
    delete (target as Record<string, unknown>)[key];
  Object.assign(target, source);
};

export function createElementChanges(
  initial: WarGridChangesOptions,
  host: ChangesHost,
  words: () => WarGridTexts,
) {
  // Options can be replaced while changes are pending (see `update`).
  let options = initial;
  const storeOptions: ChangeStoreOptions = {};
  const syncOptions = { ...initial.sync } as WarGridSyncOptions;
  let draw: (() => void) | undefined;
  let ask:
    ((preview: GridPastePreview) => Promise<PastePolicy | false>) | undefined;
  let queued = false;
  const publish = () => {
    // Several writes in one task redraw once.
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      const changes = store.getPendingChanges();
      const history = store.historyState();
      options.onChange?.(changes);
      options.onHistoryChange?.(history);
      host.changed(changes, history);
      draw?.();
      host.redraw();
    });
  };
  const fill = () =>
    refill(storeOptions, {
      ...options,
      onTrimmed: (dropped: readonly GridHistoryEntry[]) =>
        options.onHistoryTrimmed?.(dropped),
      onWarning: options.onWarning ?? ((message) => console.warn(message)),
      onChange: publish,
    } satisfies ChangeStoreOptions);
  fill();
  const store: ChangeStore = createChangeStore(
    {
      rows: () => host.rows(),
      setRows: (rows) => host.setRows(rows),
      idOf: (row, index) => host.idOf(row, index),
      label: (kind) =>
        kind === 'edit'
          ? words().editRowLabel
          : kind === 'add'
            ? words().addRowLabel
            : words().deleteRowsLabel,
    },
    storeOptions,
  );
  const rowOf = (rowId: string) =>
    host.rows().find((row, index) => host.idOf(row, index) === rowId);
  const sync =
    options.sync &&
    createChangeSync(syncOptions, {
      store,
      resolveLabel: () => words().conflictResolve,
      invalid: (rowId) =>
        host
          .checking()
          ?.api.getIssues()
          .some(
            (issue) => issue.rowId === rowId && issue.severity === 'error',
          ) ?? false,
      serverErrors: (errors) => host.checking()?.api.setServerErrors(errors),
      write: (rowId, row) => {
        const rows = host.rows().slice();
        const at = rows.findIndex((item, i) => host.idOf(item, i) === rowId);
        if (at < 0) return undefined;
        if (row) rows[at] = row;
        else rows.splice(at, 1);
        host.setRows(rows);
        return row && host.idOf(row, at);
      },
      rowOf,
      changed: publish,
      failed: (rowId, message) => host.saveFailed(rowId, message),
    });

  /**
   * Checks the cells an operation touched, then tells the server layer: an
   * automatic save must not send a value its validators have not seen yet.
   */
  const touched = (cells: readonly { rowId: string; columnId?: string }[]) => {
    const checking = host.checking();
    const columns = host.columns();
    const tell = () => {
      for (const rowId of new Set(cells.map((cell) => cell.rowId)))
        sync?.edited(rowId, rowOf(rowId));
    };
    const checks = checking
      ? cells.flatMap(({ rowId, columnId }) => {
          const row = rowOf(rowId);
          const column = columns.find((item) => item.id === columnId);
          return row && column
            ? [checking.edited(rowId, column.id, row[column.field])]
            : [];
        })
      : [];
    if (checks.length) void Promise.all(checks).then(tell, tell);
    else tell();
  };
  const columnOfField = (field: string) =>
    host.columns().find((column) => column.field === field)?.id;

  const travel = async (backwards: boolean): Promise<boolean> => {
    const history = store.getHistory();
    const next = backwards ? history.at(-1) : undefined;
    const compensating = next?.syncState === 'saved';
    if (
      compensating &&
      options.sync?.undoSaved === 'confirm' &&
      !(await options.sync.confirmUndo?.(
        new Set(next.operations.map((operation) => operation.rowId)).size,
      ))
    )
      return false;
    const entry = backwards ? store.undo() : store.redo();
    if (!entry) return false;
    const cells = entry.operations.map((operation) => ({
      rowId: operation.rowId,
      columnId:
        operation.type === 'set' ? columnOfField(operation.field) : undefined,
    }));
    if (cells[0]) host.focus(cells[0].rowId, cells[0].columnId);
    if (compensating && sync) {
      // The undo of saved data is saved too, as one group.
      const rowIds = [...new Set(cells.map((cell) => cell.rowId))];
      const result = await sync.save({ rowIds });
      sync.note('undo', result.conflicts.length ? 'blocked' : 'saved');
      if (result.conflicts.length || result.failed.length) {
        const reasons = sync.getConflicts();
        for (const rowId of rowIds) sync.rollbackRow(rowId);
        options.onUndoBlocked?.(reasons);
        return false;
      }
    } else touched(cells);
    return true;
  };

  const paste = async (
    text: string,
    anchor = host.activeCell(),
  ): Promise<PasteResult> => {
    const settings = typeof options.paste === 'object' ? options.paste : {};
    const none = { applied: 0, skipped: 0, flagged: 0 };
    if (!anchor) return none;
    const block = parseClipboardTsv(text);
    const ids = host.shownIds();
    const columns = host.columns();
    const top = ids.indexOf(anchor.rowId);
    const left = columns.findIndex((column) => column.id === anchor.columnId);
    if (top < 0 || left < 0) return none;
    const checking = host.checking();
    let outside = 0;
    const targets = block.flatMap((line, r) =>
      line.flatMap((cell, c) => {
        const rowId = ids[top + r];
        const column = columns[left + c];
        const row = rowId === undefined ? undefined : rowOf(rowId);
        if (!rowId || !column?.editable || !row) {
          outside++;
          return [];
        }
        return [{ rowId, column, row, text: cell }];
      }),
    );
    // The whole pasted row is checked together, so cross-field rules see it.
    const next = new Map<string, Row>();
    const typed = targets.map((target) => {
      const { value, message } = coerce(
        target.text,
        target.row[target.column.field],
      );
      next.set(target.rowId, {
        ...(next.get(target.rowId) ?? target.row),
        [target.column.field]: value,
      });
      return { ...target, value, bad: message };
    });
    const cells: PasteCell[] = new Array<PasteCell>(typed.length);
    let cursor = 0;
    const worker = async () => {
      while (cursor < typed.length) {
        const index = cursor++;
        const item = typed[index]!;
        const message = item.bad
          ? words().pasteType(item.column.header, item.bad)
          : await checking?.check(
              item.rowId,
              item.column.id,
              item.value,
              next.get(item.rowId)!,
            );
        cells[index] = {
          rowId: item.rowId,
          columnId: item.column.id,
          text: item.text,
          value: item.value,
          message: message || undefined,
        };
      }
    };
    await Promise.all(
      Array.from({ length: settings.concurrency ?? 6 }, worker),
    );
    const preview = {
      cells,
      invalid: cells.filter((cell) => cell.message),
    };
    let policy: PastePolicy | 'ask' = settings.policy ?? 'reject';
    const decided = await settings.beforeApply?.(preview);
    if (typeof decided === 'string') policy = decided;
    let cancelled = decided === false;
    if (policy === 'ask') {
      const chosen = preview.invalid.length ? await ask?.(preview) : 'valid';
      if (chosen) policy = chosen;
      else cancelled = true;
    }
    const written =
      cancelled || (policy === 'reject' && preview.invalid.length)
        ? []
        : policy === 'flag'
          ? cells
          : cells.filter((cell) => !cell.message);
    store.beginHistoryGroup(words().pasteLabel(written.length));
    for (const cell of written) {
      const field = columns.find((c) => c.id === cell.columnId)!.field;
      store.setValues(cell.rowId, { [field]: cell.value });
    }
    store.endHistoryGroup();
    touched(written);
    const result = {
      applied: written.filter((cell) => !cell.message).length,
      skipped: cells.length - written.length + outside,
      flagged: written.filter((cell) => cell.message).length,
    };
    settings.onResult?.(result);
    return result;
  };

  const idle: SaveResult = {
    saved: [],
    failed: [],
    conflicts: [],
    cancelled: [],
  };
  const api: WarGridChanges = {
    getPendingChanges: store.getPendingChanges,
    hasChanges: store.hasChanges,
    getRowState: (rowId) => store.getRowState(rowId),
    setValues(rowId, values, label) {
      const done = store.setValues(rowId, values, label);
      if (done)
        touched(
          Object.keys(values).map((field) => ({
            rowId,
            columnId: columnOfField(field),
          })),
        );
      return done;
    },
    addRow(row, index) {
      store.addRow(row, index);
      touched([{ rowId: host.idOf(row, index ?? host.rows().length - 1) }]);
    },
    removeRows(rowIds) {
      store.removeRows(rowIds);
      touched(rowIds.map((rowId) => ({ rowId })));
    },
    beginTransaction: () => store.beginTransaction(),
    commitTransaction: () => store.commitTransaction(),
    rollbackTransaction() {
      sync?.cancelSave();
      store.rollbackTransaction();
      host.checking()?.api.clear();
    },
    undo: () => travel(true),
    redo: () => travel(false),
    historyState: store.historyState,
    getHistory: store.getHistory,
    beginHistoryGroup: store.beginHistoryGroup,
    endHistoryGroup: store.endHistoryGroup,
    paste,
    save: (request) => sync?.save(request) ?? Promise.resolve(idle),
    cancelSave: () => sync?.cancelSave(),
    retryFailed: () => sync?.retryFailed() ?? Promise.resolve(idle),
    discardFailed: () => sync?.discardFailed(),
    rollbackRow(rowId) {
      if (sync) sync.rollbackRow(rowId);
      else store.revertRow(rowId);
    },
    getRowSyncState: (rowId) =>
      sync?.getRowSyncState(rowId) ??
      (store.getRowState(rowId) === 'unchanged' ? 'synced' : 'pending'),
    getProgress: () =>
      sync?.getProgress() ?? { done: 0, total: 0, running: false },
    getConflicts: () => sync?.getConflicts() ?? [],
    resolveConflict(rowId, resolution) {
      return sync?.resolveConflict(rowId, resolution) ?? false;
    },
    getTransactionLog: () => sync?.getTransactionLog() ?? [],
    exportTransactionLog: () =>
      sync?.exportTransactionLog() ??
      JSON.stringify({ schemaVersion: 1, entries: [] }),
  };

  // Cell marks are recomputed once per redraw, not once per cell.
  let marks: Map<string, PendingChange> | undefined;
  const markOf = (rowId: string) => {
    if (!marks) {
      marks = new Map(
        store.getPendingChanges().map((change) => [change.rowId, change]),
      );
      queueMicrotask(() => (marks = undefined));
    }
    return marks.get(rowId);
  };

  return {
    api,
    store,
    reset() {
      marks = undefined;
      store.reset();
    },
    /**
     * Takes new options and keeps the pending changes and the history, so a
     * framework that builds the object on every render loses nothing. False
     * when `sync` appeared or went away, which needs a new instance.
     */
    update(next: WarGridChangesOptions): boolean {
      if (Boolean(next.sync) !== Boolean(options.sync)) return false;
      options = next;
      fill();
      if (next.sync) refill(syncOptions, next.sync);
      draw?.();
      return true;
    },
    /** A committed inline edit, already written by the renderer. */
    edited(rowId: string, columnId: string, before: unknown, after: unknown) {
      const column = host.columns().find((item) => item.id === columnId);
      if (!column) return;
      store.record(
        { type: 'set', rowId, field: column.field, before, after },
        words().editLabel(column.header),
      );
      touched([{ rowId, columnId }]);
    },
    cellClass(rowId: string, columnId: string): string | undefined {
      if (options.indicator === false) return undefined;
      const state = sync?.stateOf(rowId);
      const change = markOf(rowId);
      const field = host.columns().find((c) => c.id === columnId)?.field;
      const dirty =
        change?.type === 'added' ||
        change?.fields.some((item) => item.field === field);
      return (
        [
          dirty && (change?.type === 'added' ? 'is-added' : 'is-dirty'),
          dirty && state === 'pending' && 'is-syncing',
          state === 'failed' && 'is-failed',
          state === 'conflict' && 'is-conflict',
        ]
          .filter(Boolean)
          .join(' ') || undefined
      );
    },
    /** Listens to keys and paste, and draws the bar and panels. */
    mount(frame: HTMLElement, grid: HTMLElement): () => void {
      const doc = frame.ownerDocument;
      const text = words();
      const releases: (() => void)[] = [];
      const listen = <K extends keyof HTMLElementEventMap>(
        type: K,
        listener: (event: HTMLElementEventMap[K]) => void,
      ) => {
        grid.addEventListener(type, listener);
        releases.push(() => grid.removeEventListener(type, listener));
      };
      // Inside an editor, undo and paste belong to the text field.
      const typing = (event: Event) =>
        (event.target as Element | null)?.closest(
          'input, textarea, select, [contenteditable]',
        );
      if (options.keyboard !== false)
        listen('keydown', (event) => {
          if (typing(event) || !(event.ctrlKey || event.metaKey)) return;
          const key = event.key.toLowerCase();
          if (key !== 'z' && key !== 'y') return;
          event.preventDefault();
          void travel(key === 'z' && !event.shiftKey);
        });
      if (options.paste)
        listen('paste', (event) => {
          if (typing(event)) return;
          const data = event.clipboardData?.getData('text/plain');
          if (!data) return;
          event.preventDefault();
          void paste(data);
        });

      const make = <K extends keyof HTMLElementTagNameMap>(
        tag: K,
        className = '',
        content = '',
      ) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (content) node.textContent = content;
        return node;
      };
      const button = (label: string, run: () => void, disabled = false) => {
        const node = make('button', 'wg-btn', label);
        node.type = 'button';
        node.disabled = disabled;
        node.addEventListener('click', run);
        return node;
      };
      let dialog: HTMLElement | undefined;
      let opener: Element | null = null;
      const close = () => {
        if (!dialog) return;
        dialog.remove();
        dialog = undefined;
        if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
        else grid.focus();
      };
      const open = (title: string, body: Node[], actions: Node[]) => {
        close();
        opener = doc.activeElement;
        const box = make('div', 'wg-dialog');
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-label', title);
        const footer = make('div', 'wg-dialog-actions');
        footer.append(...actions);
        box.append(make('p', '', title), ...body, footer);
        frame.append(box);
        dialog = box;
        box.querySelector<HTMLElement>('input, button')?.focus();
        return box;
      };
      releases.push(close);

      ask = (preview) =>
        new Promise((resolve) => {
          const list = make('ul');
          for (const cell of preview.invalid.slice(0, 50))
            list.append(
              make('li', '', `${cell.rowId}: "${cell.text}" ${cell.message}`),
            );
          const choose = (policy: PastePolicy | false) => () => {
            close();
            resolve(policy);
          };
          const box = open(
            text.pasteSummary(
              preview.cells.length - preview.invalid.length,
              preview.invalid.length,
            ),
            [list],
            [
              button(text.pasteValid, choose('valid')),
              button(text.pasteAll, choose('flag')),
              button(text.cancel, choose(false)),
            ],
          );
          box.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') choose(false)();
          });
        });

      const resolveDialog = () => {
        const conflict = api.getConflicts()[0];
        if (!conflict) return;
        const { rowId } = conflict;
        const done = (resolution: ConflictResolution) => () => {
          close();
          api.resolveConflict(rowId, resolution);
        };
        const choices: Record<string, 'mine' | 'theirs'> = {};
        const group = `wg-conflict-${++dialogs}`;
        const body = conflict.fields.map((item) => {
          const set = make('fieldset');
          set.append(
            make(
              'legend',
              '',
              `${item.field}${item.auto ? ` (${text.conflictMerged})` : ''} · ${text.conflictBase}: ${String(item.base)}`,
            ),
          );
          choices[item.field] = item.auto ?? 'mine';
          for (const side of ['mine', 'theirs'] as const) {
            const label = make('label');
            const radio = make('input');
            radio.type = 'radio';
            radio.name = `${group}-${item.field}`;
            radio.value = side;
            radio.checked = choices[item.field] === side;
            radio.addEventListener(
              'change',
              () => (choices[item.field] = side),
            );
            label.append(
              radio,
              ` ${side === 'mine' ? text.conflictMine : text.conflictTheirs}: ${String(item[side])}`,
            );
            set.append(label);
          }
          return set;
        });
        const deleted = conflict.server === null;
        const box = open(
          deleted ? text.conflictDeleted(rowId) : text.conflictTitle(rowId),
          body,
          [
            deleted
              ? button(text.conflictRecreate, done('mine'))
              : button(text.conflictResolve, done(choices)),
            ...(deleted ? [button(text.conflictDiscard, done('theirs'))] : []),
            button(text.cancel, close),
          ],
        );
        box.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') close();
        });
      };

      const bar = options.controls ? make('div', 'wg-changes') : undefined;
      const banner = options.sync ? make('div', 'wg-banner') : undefined;
      const history = options.historyPanel
        ? make('section', 'wg-issues wg-history')
        : undefined;
      const log = options.logPanel
        ? make('section', 'wg-issues wg-log')
        : undefined;
      if (bar) {
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', text.changesLabel);
        frame.prepend(bar);
      }
      if (banner) {
        banner.setAttribute('role', 'status');
        if (bar) bar.after(banner);
        else frame.prepend(banner);
      }
      history?.setAttribute('aria-label', text.historyLabel);
      log?.setAttribute('aria-label', text.logLabel);
      for (const panel of [history, log]) if (panel) frame.append(panel);
      releases.push(() => {
        for (const node of [bar, banner, history, log]) node?.remove();
      });

      draw = () => {
        const count = store.getPendingChanges().length;
        const state = store.historyState();
        const progress = api.getProgress();
        if (bar) {
          const badge = make('span', '', text.changesCount(count));
          badge.setAttribute('role', 'status');
          bar.replaceChildren(
            badge,
            button(text.undo, () => void travel(true), !state.canUndo),
            button(text.redo, () => void travel(false), !state.canRedo),
            ...(options.sync
              ? [
                  button(
                    text.save,
                    () => void api.save(),
                    !count || progress.running,
                  ),
                ]
              : []),
            ...(progress.running
              ? [
                  button(text.cancel, () => api.cancelSave()),
                  make(
                    'span',
                    '',
                    text.saveProgress(progress.done, progress.total),
                  ),
                ]
              : []),
            button(text.discardAll, () => api.rollbackTransaction(), !count),
          );
        }
        if (banner) {
          const failures = [...(sync?.getFailures() ?? [])];
          const conflicts = api.getConflicts();
          const parts: Node[] = [];
          if (failures.length)
            parts.push(
              make(
                'span',
                '',
                text.saveFailed(failures.length, failures[0]![1]),
              ),
              button(text.retry, () => void api.retryFailed()),
              button(text.discardFailed, () => api.discardFailed()),
            );
          if (conflicts.length)
            parts.push(
              make('span', '', text.conflictCount(conflicts.length)),
              button(text.conflictReview, resolveDialog),
            );
          banner.replaceChildren(...parts);
          banner.hidden = !parts.length;
        }
        if (history) {
          const list = make('ol');
          for (const entry of store.getHistory().slice(-50))
            list.append(
              make(
                'li',
                '',
                options.sync
                  ? `${entry.label} (${entry.syncState === 'saved' ? text.saved : text.unsaved})`
                  : entry.label,
              ),
            );
          history.replaceChildren(make('p', '', text.historyLabel), list);
        }
        if (log) {
          const list = make('ol');
          for (const entry of api.getTransactionLog().slice(-50))
            list.append(
              make(
                'li',
                '',
                `${entry.time.slice(11, 19)} #${entry.transactionId} ${entry.action} ${entry.rowId ?? ''} ${entry.outcome}`,
              ),
            );
          log.replaceChildren(
            make('p', '', text.logLabel),
            button(text.logExport, () => {
              const link = make('a');
              link.href = URL.createObjectURL(
                new Blob([api.exportTransactionLog()], {
                  type: 'application/json',
                }),
              );
              link.download = 'transaction-log.json';
              link.click();
              // Some browsers start the download after the click returns.
              setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            }),
            list,
          );
        }
      };
      draw();
      return () => {
        draw = undefined;
        ask = undefined;
        for (const release of releases) release();
      };
    },
  };
}

export type ElementChanges = ReturnType<typeof createElementChanges>;
