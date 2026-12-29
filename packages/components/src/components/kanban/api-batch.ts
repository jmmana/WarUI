/** Batches: one render, one summary event, and all-or-nothing when asked. */
import {
  emitAfter,
  getEventInit,
  handleApiCall,
  type ApiBatch,
  type ApiContext,
} from './api-context.js';
import { applyBoardData } from './data-binding.js';
import { createChangeEntries } from './interact-changes.js';
import { setSelection } from './interact-selection.js';
import { setAnnouncement } from './interact-session.js';
import { focusCard } from './interact-focus.js';
import { getDataText } from './data-text.js';
import { getBoardText } from './kanban-text.js';
import { getLeafColumns } from './board-groups.js';
import type {
  KanbanActionResult,
  KanbanBatchOptions,
  KanbanBatchResult,
} from './api-types.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

let batches = 0;

interface Snapshot {
  readonly cards: readonly KanbanCard[];
  readonly columns: readonly KanbanColumn[];
  readonly selection: readonly string[];
  readonly focused: string | undefined;
}

/** Returns what a rollback puts back. */
function getSnapshot(context: ApiContext): Snapshot {
  const { host } = context;
  const active = (host.renderRoot as ShadowRoot)
    .activeElement as HTMLElement | null;
  return {
    cards: host.viewCards,
    columns: host.columns,
    selection: host.selectedIds ?? [],
    focused: active?.dataset['cardId'],
  };
}

/** Puts data, order, selection and focus back. */
function applySnapshot(context: ApiContext, snapshot: Snapshot): void {
  const { host } = context;
  const cardIds = [...host.viewCards, ...snapshot.cards].map((c) => c.id);
  const columnIds = [...host.columns, ...snapshot.columns].map((c) => c.id);
  applyBoardData(
    host,
    {
      cards: createChangeEntries(host.viewCards, snapshot.cards, [
        ...new Set(cardIds),
      ]),
      columns: createChangeEntries(host.columns, snapshot.columns, [
        ...new Set(columnIds),
      ]),
    },
    'after',
  );
  host.viewCards = snapshot.cards;
  host.columns = snapshot.columns;
  setSelection(host, snapshot.selection);
  if (snapshot.focused) void focusCard(host, snapshot.focused);
}

/** Holds the board's next draw until the batch is over. */
function setRenderGate(context: ApiContext): () => void {
  const host = context.host as unknown as {
    scheduleUpdate: (this: object) => void | Promise<unknown>;
  };
  const draw = host.scheduleUpdate;
  let open!: () => void;
  const gate = new Promise<void>((resolve) => (open = resolve));
  host.scheduleUpdate = async () => {
    await gate;
    return draw.call(host);
  };
  let isHeld = true;
  return () => {
    if (!isHeld) return;
    isHeld = false;
    delete (host as { scheduleUpdate?: unknown }).scheduleUpdate;
    open();
  };
}

/** Says once what a batch moved. */
function setSummary(
  context: ApiContext,
  operations: readonly KanbanActionResult[],
): void {
  const moved = operations.filter((o) => o.status === 'ok' && o.columnId);
  const columnId = moved[0]?.columnId;
  if (!moved.length || moved.some((o) => o.columnId !== columnId)) return;
  const column = getLeafColumns(context.host).find((c) => c.id === columnId);
  if (column)
    setAnnouncement(
      context.host,
      getBoardText(context.host)('kanbanMovedMany', {
        count: moved.length,
        column: column.title,
      }),
    );
}

/** Commits a batch or undoes it, and tells the handlers. */
function applyBatchEnd(
  context: ApiContext,
  batch: ApiBatch,
  operations: KanbanActionResult[],
  snapshot: Snapshot,
  error: { cause: unknown } | undefined,
): KanbanBatchResult {
  const refused = operations.find((o) => o.status === 'cancelled');
  const cause = error ? error.cause : refused?.reason;
  const init = { ...getEventInit(context), batchId: batch.id };
  if (batch.isAtomic && (error || refused)) {
    context.batch = undefined;
    const before = context.call.silent;
    context.call.silent = true;
    applySnapshot(context, snapshot);
    context.call.silent = before;
    const text = getDataText(context.host, 'kanbanReverted', {
      cause: String((cause as Error)?.message ?? cause),
    });
    void context.host.updateComplete.then(() =>
      setAnnouncement(context.host, text),
    );
    emitAfter(context, 'batchRolledBack', { cause, operations }, init);
    return { status: 'rolled-back', batchId: batch.id, operations, cause };
  }
  context.batch = undefined;
  void context.host.updateComplete.then(() => {
    batch.events.forEach((send) => send());
    setSummary(context, operations);
  });
  emitAfter(context, 'batchCommitted', { operations }, init);
  if (error) throw error.cause;
  return { status: 'ok', batchId: batch.id, operations };
}

/** Opens a batch; the returned function closes it. */
export function openBatch(
  context: ApiContext,
  options: KanbanBatchOptions,
): (error?: { cause: unknown }) => Promise<KanbanBatchResult> {
  batches += 1;
  const batch: ApiBatch = {
    id: `batch-${batches}`,
    isDeferred: options.deferAfterEvents ?? false,
    isAtomic: options.atomic ?? false,
    operations: [],
    events: [],
  };
  const snapshot = getSnapshot(context);
  const release = setRenderGate(context);
  context.batch = batch;
  context.releaseRender = release;
  return async (error) => {
    let failure = error;
    const operations: KanbanActionResult[] = [];
    for (const answer of await Promise.allSettled(batch.operations)) {
      if (answer.status === 'fulfilled') operations.push(answer.value);
      else failure ??= { cause: answer.reason };
    }
    release();
    return applyBatchEnd(context, batch, operations, snapshot, failure);
  };
}

/** Runs `fn` as one batch; a batch inside a batch joins the outer one. */
export function handleBatch(
  context: ApiContext,
  fn: () => unknown,
  options: KanbanBatchOptions = {},
): Promise<KanbanBatchResult> {
  return handleApiCall(context, {}, async () => {
    const outer = context.batch;
    if (outer) {
      await fn();
      const operations = await Promise.all(outer.operations);
      return { status: 'ok' as const, batchId: outer.id, operations };
    }
    const close = openBatch(context, options);
    let failure: { cause: unknown } | undefined;
    try {
      const result = fn();
      if (result instanceof Promise) await result;
    } catch (cause) {
      failure = { cause };
    }
    return close(failure);
  });
}
