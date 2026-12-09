import type { GridApi } from './create-grid.js';
import { validateJson, type JsonSchema, type ValidationError } from './command-schema.js';

export type { JsonSchema, ValidationError } from './command-schema.js';

export type CommandOrigin = 'developer' | 'ai';
export type Scope = 'view:read' | 'view:write' | 'selection:write' | 'data:write';
export const allScopes: readonly Scope[] = ['view:read', 'view:write', 'selection:write', 'data:write'];

export interface Command { readonly op: string; readonly [key: string]: unknown }

export type CommandErrorCode = 'VALIDATION' | 'PERMISSION' | 'REJECTED' | 'FAILED' | 'DISABLED' | 'INVALIDATED';
export type CommandResult =
  | { readonly ok: true; readonly op: string; readonly dryRun: boolean; readonly predicted: Prediction; readonly journalId?: number }
  | { readonly ok: false; readonly op: string; readonly code: CommandErrorCode; readonly message: string; readonly errors?: readonly ValidationError[] };

export interface Prediction { readonly affectedRows: number; readonly affectedCells: number }
export interface MutationPreview {
  readonly cells: readonly { readonly rowId: string; readonly columnId: string; readonly before: unknown; readonly after: unknown }[];
  readonly total: number;
  readonly pageSize: number;
  readonly pages: number;
  readonly dataVersion: number;
  page(index: number): MutationPreview['cells'];
}

export interface BoundaryConfig {
  /** 'include' shares only the listed columns; 'exclude' shares all but the listed ones. Default: include with an empty list, so nothing is shared. */
  readonly mode?: 'include' | 'exclude';
  readonly columns?: readonly string[];
  /** Rows of cell values that may leave the grid. Default 0: no cell values. */
  readonly maxRows?: number;
  readonly maskers?: Readonly<Record<string, (value: unknown) => unknown>>;
}

export interface ContextPayload { readonly prompt: string; readonly columns: readonly { readonly id: string }[]; readonly rows: readonly Record<string, unknown>[]; readonly json: string; readonly bytes: number }

export interface AiProviderAdapter {
  translate(payload: ContextPayload, signal: AbortSignal): Promise<{ readonly commands: readonly unknown[] }>;
  readonly capabilities?: { readonly clarification?: boolean; readonly streaming?: boolean };
}

export type KitEvent =
  | 'commandExecuted' | 'commandFailed' | 'commandRejected' | 'permissionDenied' | 'batchExecuted' | 'journalChange' | 'catalogChange'
  | 'aiStateChange' | 'confirmationRequested' | 'confirmationResolved' | 'providerError' | 'beforeContextSend';

export interface ViewFilter { readonly columnId: string; readonly operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'between'; readonly value: string | number | boolean | readonly [string | number, string | number] }
/** The core grid has no filter model, so filters travel through an application-supplied bridge. */
export interface ViewFilterBridge { get(): readonly ViewFilter[]; set(filters: readonly ViewFilter[]): void }

export interface CommandKitOptions {
  readonly filterBridge?: ViewFilterBridge;
  readonly commands?: { readonly strictMode?: boolean; readonly allowAdditionalProperties?: boolean; readonly journalLimit?: number };
  readonly ai?: {
    readonly enabled?: boolean;
    readonly permissions?: { readonly scopes?: readonly Scope[]; /** Developer calls respect scopes only when false. Default true (bypass). */ readonly bypassForDeveloper?: boolean };
    readonly dataBoundary?: BoundaryConfig;
    readonly requireContextApproval?: boolean;
    readonly provider?: AiProviderAdapter;
    /** Renders the preview and resolves true to approve. Without a renderer, AI mutations are rejected. */
    readonly confirmationRenderer?: (preview: MutationPreview, commands: readonly Command[]) => Promise<boolean> | boolean;
  };
}

interface OpDef {
  readonly name: string;
  readonly scope: Scope;
  readonly mutating: boolean;
  readonly summary: string;
  schema(columns: readonly string[]): JsonSchema;
}

const dir = { type: 'string', enum: ['asc', 'desc'] } as const;
const ops: readonly OpDef[] = [
  { name: 'sort', scope: 'view:write', mutating: false, summary: 'Sort by one or more columns', schema: (c) => ({ type: 'object', required: ['op', 'columns'], additionalProperties: false, properties: { op: { const: 'sort' }, columns: { type: 'array', minItems: 1, maxItems: 5, items: { type: 'object', required: ['columnId', 'direction'], additionalProperties: false, properties: { columnId: { type: 'string', enum: c }, direction: dir } } } } }) },
  { name: 'setView', scope: 'view:write', mutating: false, summary: 'Set sort, grouping and filters in one step', schema: (c) => ({ type: 'object', required: ['op'], additionalProperties: false, properties: { op: { const: 'setView' }, sort: { type: 'array', maxItems: 5, items: { type: 'object', required: ['columnId', 'direction'], additionalProperties: false, properties: { columnId: { type: 'string', enum: c }, direction: dir } } }, groupBy: { type: 'array', maxItems: 5, items: { type: 'string', enum: c } }, filters: { type: 'array', maxItems: 10, items: { type: 'object', required: ['columnId', 'operator', 'value'], additionalProperties: false, properties: { columnId: { type: 'string', enum: c }, operator: { type: 'string', enum: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'contains', 'between'] }, value: {} } } } } }) },
  { name: 'clearSort', scope: 'view:write', mutating: false, summary: 'Remove all sorting', schema: () => ({ type: 'object', required: ['op'], additionalProperties: false, properties: { op: { const: 'clearSort' } } }) },
  { name: 'groupBy', scope: 'view:write', mutating: false, summary: 'Group rows by columns', schema: (c) => ({ type: 'object', required: ['op', 'columns'], additionalProperties: false, properties: { op: { const: 'groupBy' }, columns: { type: 'array', maxItems: 5, items: { type: 'string', enum: c } } } }) },
  { name: 'setColumnWidth', scope: 'view:write', mutating: false, summary: 'Set a column width in pixels', schema: (c) => ({ type: 'object', required: ['op', 'columnId', 'width'], additionalProperties: false, properties: { op: { const: 'setColumnWidth' }, columnId: { type: 'string', enum: c }, width: { type: 'integer', minimum: 40, maximum: 1000 } } }) },
  { name: 'scrollToRow', scope: 'view:read', mutating: false, summary: 'Scroll a row into view', schema: () => ({ type: 'object', required: ['op', 'rowId'], additionalProperties: false, properties: { op: { const: 'scrollToRow' }, rowId: { type: 'string', minLength: 1, maxLength: 200 } } }) },
  { name: 'selectRows', scope: 'selection:write', mutating: false, summary: 'Select rows by id', schema: () => ({ type: 'object', required: ['op', 'rowIds'], additionalProperties: false, properties: { op: { const: 'selectRows' }, rowIds: { type: 'array', maxItems: 1000, items: { type: 'string', minLength: 1, maxLength: 200 } } } }) },
  { name: 'clearSelection', scope: 'selection:write', mutating: false, summary: 'Clear the selection', schema: () => ({ type: 'object', required: ['op'], additionalProperties: false, properties: { op: { const: 'clearSelection' } } }) },
  { name: 'updateCells', scope: 'data:write', mutating: true, summary: 'Change cell values', schema: (c) => ({ type: 'object', required: ['op', 'edits'], additionalProperties: false, properties: { op: { const: 'updateCells' }, edits: { type: 'array', minItems: 1, maxItems: 1000, items: { type: 'object', required: ['rowId', 'columnId', 'value'], additionalProperties: false, properties: { rowId: { type: 'string', minLength: 1 }, columnId: { type: 'string', enum: c }, value: {} } } } } }) },
];

export type StepStatus = 'applied' | 'failed' | 'skipped' | 'rolled-back';
export interface BatchResult { readonly ok: boolean; readonly atomic: boolean; readonly steps: readonly { readonly index: number; readonly op: string; readonly status: StepStatus; readonly message?: string }[]; readonly journalId?: number }

export class AiDisabledError extends Error { override name = 'AiDisabledError'; }

type Listener = (payload: unknown) => void;

export function createCommandKit<TRow extends object>(grid: GridApi<TRow>, options: CommandKitOptions = {}) {
  const listeners = new Map<KitEvent, Set<Listener>>();
  const emit = (e: KitEvent, payload: unknown) => { for (const l of listeners.get(e) ?? []) l(payload); };
  const on = (e: KitEvent, l: Listener) => { const set = listeners.get(e) ?? new Set<Listener>(); set.add(l); listeners.set(e, set); return () => set.delete(l); };

  let aiEnabled = options.ai?.enabled === true;
  let disabledReason: string | undefined = aiEnabled ? undefined : 'AI is off by default; call ai.enable() to opt in';
  const scopes = new Set<Scope>(options.ai?.permissions?.scopes ?? []);
  const bypassForDeveloper = options.ai?.permissions?.bypassForDeveloper !== false;
  let boundary: Required<Pick<BoundaryConfig, 'mode' | 'columns' | 'maxRows'>> & { maskers: NonNullable<BoundaryConfig['maskers']> } = {
    mode: options.ai?.dataBoundary?.mode ?? 'include', columns: [...(options.ai?.dataBoundary?.columns ?? [])], maxRows: options.ai?.dataBoundary?.maxRows ?? 0, maskers: options.ai?.dataBoundary?.maskers ?? {},
  };
  const journalLimit = options.commands?.journalLimit ?? 100;

  const allColumnIds = () => grid.getColumns().map((c) => c.id);
  const boundaryColumns = () => allColumnIds().filter((id) => (boundary.mode === 'include' ? boundary.columns.includes(id) : !boundary.columns.includes(id)));
  const columnsFor = (origin: CommandOrigin) => (origin === 'ai' ? boundaryColumns() : allColumnIds());
  const defOf = (op: unknown) => ops.find((d) => d.name === op);
  const allowed = (def: OpDef, origin: CommandOrigin) => (origin === 'developer' && bypassForDeveloper) || scopes.has(def.scope);

  const schemaFor = (def: OpDef, origin: CommandOrigin): JsonSchema => def.schema(columnsFor(origin));

  function validate(command: unknown, o: { readonly origin?: CommandOrigin } = {}): { readonly ok: boolean; readonly errors: readonly ValidationError[] } {
    const origin = o.origin ?? 'developer';
    const def = typeof command === 'object' && command !== null ? defOf((command as Command).op) : undefined;
    if (!def) { const errors = [{ pointer: '/op', keyword: 'enum', message: `unknown op; expected one of: ${ops.map((d) => d.name).join(', ')}` }]; emit('commandRejected', { command, errors }); return { ok: false, errors }; }
    const errors = validateJson(schemaFor(def, origin), command, { allowAdditionalProperties: options.commands?.allowAdditionalProperties === true });
    if (def.name === 'updateCells' && errors.length === 0)
      (command as { edits: { rowId: string }[] }).edits.forEach((e, i) => { if (grid.getRowById(e.rowId) === undefined) errors.push({ pointer: `/edits/${i}/rowId`, keyword: 'exists', message: `row "${e.rowId}" does not exist` }); });
    if (errors.length) emit('commandRejected', { command, errors });
    return { ok: errors.length === 0, errors };
  }

  const fieldOf = (columnId: string): string => { const c = grid.getColumns().find((x) => x.id === columnId) as { field?: unknown } | undefined; return typeof c?.field === 'string' ? c.field : columnId; };

  function predict(command: Command): Prediction {
    const rows = grid.getVisibleRows().length;
    switch (command.op) {
      case 'selectRows': { const ids = (command.rowIds as string[]).filter((id) => grid.getRowById(id) !== undefined); return { affectedRows: ids.length, affectedCells: 0 }; }
      case 'clearSelection': return { affectedRows: grid.getSelectedCount(), affectedCells: 0 };
      case 'updateCells': { const edits = command.edits as { rowId: string }[]; return { affectedRows: new Set(edits.map((e) => e.rowId)).size, affectedCells: edits.length }; }
      case 'scrollToRow': return { affectedRows: 1, affectedCells: 0 };
      default: return { affectedRows: rows, affectedCells: 0 };
    }
  }

  /** Applies a validated command and returns how to undo it. */
  function apply(command: Command): () => void {
    switch (command.op) {
      case 'sort': { const prev = grid.getSortModel(); grid.setSort((command.columns as { columnId: string; direction: 'asc' | 'desc' }[]).map((c) => ({ columnId: c.columnId, direction: c.direction }))); return () => grid.setSort(prev); }
      case 'setView': {
        const prevSort = grid.getSortModel();
        const prevGroup = grid.getGroupBy();
        const prevFilters = options.filterBridge?.get();
        if (command.filters !== undefined && !options.filterBridge) throw new Error('filters need a filterBridge');
        if (command.sort !== undefined) grid.setSort((command.sort as { columnId: string; direction: 'asc' | 'desc' }[]).map((c) => ({ columnId: c.columnId, direction: c.direction })));
        if (command.groupBy !== undefined) grid.setGroupBy(command.groupBy as string[]);
        if (command.filters !== undefined) options.filterBridge?.set(command.filters as ViewFilter[]);
        return () => { grid.setSort(prevSort); grid.setGroupBy(prevGroup); if (prevFilters) options.filterBridge?.set(prevFilters); };
      }
      case 'clearSort': { const prev = grid.getSortModel(); grid.setSort([]); return () => grid.setSort(prev); }
      case 'groupBy': { const prev = grid.getGroupBy(); grid.setGroupBy(command.columns as string[]); return () => grid.setGroupBy(prev); }
      case 'setColumnWidth': { const id = command.columnId as string; const prev = (grid.getColumns().find((c) => c.id === id) as { width?: number } | undefined)?.width ?? 120; grid.setColumnWidth(id, command.width as number); return () => grid.setColumnWidth(id, prev); }
      case 'scrollToRow': { const prev = grid.getViewport(); grid.scrollToRow(command.rowId as string, 'start'); return () => { grid.importState({ version: 2, viewport: { ...(prev.anchorRowId !== undefined && { anchorRowId: prev.anchorRowId }), offset: prev.offset } }, { include: ['viewport'] }); }; }
      case 'selectRows': case 'clearSelection': {
        const prev = grid.getSelection();
        const restore = () => { if (prev.inclusive) grid.setSelection(prev.ids); else { grid.selectAll(); grid.deselectRows(prev.except); } };
        if (command.op === 'clearSelection') grid.clearSelection(); else grid.setSelection((command.rowIds as string[]).filter((id) => grid.getRowById(id) !== undefined));
        return restore;
      }
      case 'updateCells': {
        const edits = command.edits as { rowId: string; columnId: string; value: unknown }[];
        const all = grid.getState().rows;
        const updated = new Map<TRow, TRow>();
        for (const e of edits) {
          const node = grid.getRowById(e.rowId);
          if (!node) continue;
          updated.set(node.data, { ...(updated.get(node.data) ?? node.data), [fieldOf(e.columnId)]: e.value });
        }
        grid.setRows(all.map((r) => updated.get(r) ?? r));
        return () => grid.setRows([...all]);
      }
      default: throw new Error(`unknown op ${command.op}`);
    }
  }

  // ---- journal -------------------------------------------------------------
  interface Entry { readonly id: number; readonly label: string; readonly origin: CommandOrigin; undo(): void; redo(): () => void }
  let journal: Entry[] = [];
  let redoStack: Entry[] = [];
  let nextId = 1;
  const pushJournal = (label: string, origin: CommandOrigin, undo: () => void, redo: () => () => void): number => {
    const entry: Entry = { id: nextId++, label, origin, undo, redo };
    journal.push(entry);
    if (journal.length > journalLimit) journal = journal.slice(journal.length - journalLimit);
    redoStack = [];
    emit('journalChange', { size: journal.length });
    return entry.id;
  };

  // ---- confirmation --------------------------------------------------------
  function preview(commands: readonly Command[]): MutationPreview {
    const cells: { rowId: string; columnId: string; before: unknown; after: unknown }[] = [];
    for (const c of commands) if (c.op === 'updateCells') for (const e of c.edits as { rowId: string; columnId: string; value: unknown }[]) cells.push({ rowId: e.rowId, columnId: e.columnId, before: grid.getCellValue(grid.getRowById(e.rowId)?.data as TRow, e.columnId), after: e.value });
    const pageSize = 100;
    return { cells, total: cells.length, pageSize, pages: Math.max(1, Math.ceil(cells.length / pageSize)), dataVersion: grid.getState().version, page: (i) => cells.slice(i * pageSize, (i + 1) * pageSize) };
  }
  const isMutating = (c: Command) => defOf(c.op)?.mutating === true;
  const samePreview = (a: MutationPreview, b: MutationPreview) => JSON.stringify(a.cells) === JSON.stringify(b.cells);

  async function confirm(input: Command | readonly Command[]): Promise<{ readonly approved: boolean; readonly invalidated?: boolean; readonly preview: MutationPreview }> {
    const list = Array.isArray(input) ? (input as readonly Command[]) : [input as Command];
    const first = preview(list);
    emit('confirmationRequested', { preview: first });
    const renderer = options.ai?.confirmationRenderer;
    const approved = renderer ? await renderer(first, list) : false;
    if (!approved) { emit('confirmationResolved', { approved: false }); return { approved: false, preview: first }; }
    const fresh = preview(list);
    // The data may have changed while the user reviewed: recompute, and invalidate when the diff differs.
    if (fresh.dataVersion !== first.dataVersion && !samePreview(first, fresh)) { emit('confirmationResolved', { approved: false, invalidated: true }); return { approved: false, invalidated: true, preview: fresh }; }
    emit('confirmationResolved', { approved: true });
    return { approved: true, preview: fresh };
  }

  // ---- execute -------------------------------------------------------------
  const fail = (op: string, code: CommandErrorCode, message: string, errors?: readonly ValidationError[]): CommandResult => {
    const r: CommandResult = { ok: false, op, code, message, ...(errors && { errors }) };
    emit(code === 'PERMISSION' ? 'permissionDenied' : 'commandFailed', r);
    return r;
  };

  function gate(command: unknown, origin: CommandOrigin): { ok: true; def: OpDef; cmd: Command } | { ok: false; result: CommandResult } {
    if (origin === 'ai' && !aiEnabled) return { ok: false, result: fail(String((command as Command | undefined)?.op ?? ''), 'DISABLED', disabledReason ?? 'AI is disabled') };
    const v = validate(command, { origin });
    const op = String((command as Command | undefined)?.op ?? '');
    if (!v.ok) return { ok: false, result: fail(op, 'VALIDATION', 'command failed validation', v.errors) };
    const def = defOf(op) as OpDef;
    if (!allowed(def, origin)) return { ok: false, result: fail(op, 'PERMISSION', `scope "${def.scope}" is not granted; "${op}" is refused`) };
    return { ok: true, def, cmd: command as Command };
  }

  async function execute(command: unknown, o: { readonly origin?: CommandOrigin; readonly dryRun?: boolean } = {}): Promise<CommandResult> {
    const origin = o.origin ?? 'developer';
    const g = gate(command, origin);
    if (!g.ok) return g.result;
    const predicted = predict(g.cmd);
    if (o.dryRun) return { ok: true, op: g.def.name, dryRun: true, predicted };
    if (origin === 'ai' && g.def.mutating) {
      const c = await confirm(g.cmd);
      if (!c.approved) return fail(g.def.name, c.invalidated ? 'INVALIDATED' : 'REJECTED', c.invalidated ? 'data changed during review' : 'the user rejected the change');
    }
    try {
      const undo = apply(g.cmd);
      const journalId = pushJournal(g.def.name, origin, undo, () => apply(g.cmd));
      const result: CommandResult = { ok: true, op: g.def.name, dryRun: false, predicted, journalId };
      emit('commandExecuted', result);
      return result;
    } catch (error) {
      return fail(g.def.name, 'FAILED', error instanceof Error ? error.message : 'command failed');
    }
  }

  const canExecute = (command: unknown, o: { readonly origin?: CommandOrigin } = {}): boolean => {
    const origin = o.origin ?? 'developer';
    if (origin === 'ai' && !aiEnabled) return false;
    const def = typeof command === 'object' && command !== null ? defOf((command as Command).op) : undefined;
    return !!def && allowed(def, origin) && validateJson(schemaFor(def, origin), command, { allowAdditionalProperties: options.commands?.allowAdditionalProperties === true }).length === 0;
  };

  // ---- batches -------------------------------------------------------------
  async function executeBatch(commands: readonly unknown[], o: { readonly origin?: CommandOrigin; readonly atomic?: boolean } = {}): Promise<BatchResult> {
    const origin = o.origin ?? 'developer';
    const atomic = o.atomic !== false;
    const steps: { index: number; op: string; status: StepStatus; message?: string }[] = commands.map((c, index) => ({ index, op: String((c as Command | undefined)?.op ?? ''), status: 'skipped' }));
    const gates = commands.map((c) => gate(c, origin));
    const badIndex = gates.findIndex((g) => !g.ok);
    if (badIndex >= 0 && atomic) { const g = gates[badIndex]; steps[badIndex] = { ...steps[badIndex] as (typeof steps)[number], status: 'failed', message: g && !g.ok && !g.result.ok ? g.result.message : 'invalid' }; return { ok: false, atomic, steps }; }
    const good = gates.filter((g): g is Extract<typeof g, { ok: true }> => g.ok).map((g) => g.cmd);
    if (origin === 'ai' && good.some(isMutating)) {
      const c = await confirm(good);
      if (!c.approved) return { ok: false, atomic, steps: steps.map((s) => ({ ...s, message: c.invalidated ? 'data changed during review' : 'rejected by the user' })) };
    }
    const undos: (() => void)[] = [];
    let failedAt = -1;
    for (let i = 0; i < commands.length; i++) {
      const g = gates[i] as (typeof gates)[number];
      if (!g.ok) { steps[i] = { ...(steps[i] as (typeof steps)[number]), status: 'failed', message: g.result.ok ? '' : g.result.message }; failedAt = i; if (atomic) break; continue; }
      try { undos.push(apply(g.cmd)); steps[i] = { ...(steps[i] as (typeof steps)[number]), status: 'applied' }; }
      catch (error) { steps[i] = { ...(steps[i] as (typeof steps)[number]), status: 'failed', message: error instanceof Error ? error.message : 'failed' }; failedAt = i; if (atomic) break; }
    }
    if (failedAt >= 0 && atomic) {
      for (const undo of undos.reverse()) undo();
      return { ok: false, atomic, steps: steps.map((s) => (s.status === 'applied' ? { ...s, status: 'rolled-back' } : s)) };
    }
    const applied = commands.filter((_, i) => steps[i]?.status === 'applied') as Command[];
    const journalId = applied.length ? pushJournal(`batch of ${applied.length}`, origin, () => { for (const u of [...undos].reverse()) u(); }, () => { const again = applied.map((c) => apply(c)); return () => { for (const u of again.reverse()) u(); }; }) : undefined;
    const result: BatchResult = { ok: failedAt < 0, atomic, steps, ...(journalId !== undefined && { journalId }) };
    emit('batchExecuted', result);
    return result;
  }

  // ---- AI --------------------------------------------------------------------
  const enabledGuard = () => { if (!aiEnabled) throw new AiDisabledError(disabledReason ?? 'AI is disabled'); };

  function buildContext(prompt: string): ContextPayload {
    enabledGuard();
    const cols = boundaryColumns();
    const rows = boundary.maxRows > 0 ? grid.getVisibleRows().slice(0, boundary.maxRows).map((r) => Object.fromEntries(cols.map((c) => { const raw = grid.getCellValue(r, c); const mask = boundary.maskers[c]; return [c, mask ? mask(raw) : raw]; }))) : [];
    const body = { prompt, columns: cols.map((id) => ({ id })), rows };
    const json = JSON.stringify(body);
    return { ...body, json, bytes: new TextEncoder().encode(json).length };
  }

  let requestToken = 0;
  async function translate(prompt: string, o: { readonly signal?: AbortSignal } = {}): Promise<{ readonly ok: boolean; readonly code?: 'DISABLED' | 'CANCELLED' | 'ABORTED' | 'PROVIDER_ERROR' | 'NO_PROVIDER'; readonly commands: readonly Command[]; readonly rejected: readonly { readonly command: unknown; readonly errors: readonly ValidationError[] }[]; readonly payload?: ContextPayload }> {
    if (!aiEnabled) return { ok: false, code: 'DISABLED', commands: [], rejected: [] };
    const provider = options.ai?.provider;
    if (!provider) return { ok: false, code: 'NO_PROVIDER', commands: [], rejected: [] };
    const payload = buildContext(prompt);
    emit('beforeContextSend', payload);
    if (options.ai?.requireContextApproval) {
      const hook = approveHook;
      if (!hook || !(await hook(payload))) return { ok: false, code: 'CANCELLED', commands: [], rejected: [], payload };
    }
    const mine = ++requestToken;
    const controller = new AbortController();
    o.signal?.addEventListener('abort', () => controller.abort());
    try {
      const out = await provider.translate(payload, controller.signal);
      if (mine !== requestToken || controller.signal.aborted) return { ok: false, code: 'ABORTED', commands: [], rejected: [], payload };
      const commands: Command[] = [];
      const rejected: { command: unknown; errors: readonly ValidationError[] }[] = [];
      for (const c of out.commands) { const v = validate(c, { origin: 'ai' }); if (v.ok) commands.push(c as Command); else rejected.push({ command: c, errors: v.errors }); }
      return { ok: true, commands, rejected, payload };
    } catch (error) {
      emit('providerError', error);
      return { ok: false, code: 'PROVIDER_ERROR', commands: [], rejected: [], payload };
    }
  }
  let approveHook: ((payload: ContextPayload) => Promise<boolean> | boolean) | undefined;

  const catalog = (origin: CommandOrigin = 'developer') =>
    ops.filter((d) => allowed(d, origin)).map((d) => ({ name: d.name, summary: d.summary, scope: d.scope, mutating: d.mutating, schema: schemaFor(d, origin) }));

  const stable = (v: unknown): unknown => (Array.isArray(v) ? v.map(stable) : typeof v === 'object' && v !== null ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, stable(x)])) : v);

  const commandsApi = {
    execute, canExecute, validate, executeBatch,
    list: (o: { readonly origin?: CommandOrigin } = {}) => catalog(o.origin).map(({ name, summary, scope, mutating }) => ({ name, summary, scope, mutating })),
    getSchema: (op: string, o: { readonly origin?: CommandOrigin } = {}) => catalog(o.origin).find((d) => d.name === op)?.schema,
    /** Deterministic for identical state: sorted keys, sorted ops. */
    exportToolDefinitions: (format: 'json-schema' | 'openai' | 'mcp', o: { readonly origin?: CommandOrigin } = {}) => stable(catalog(o.origin).map((d) => (format === 'openai' ? { type: 'function', function: { name: d.name, description: d.summary, parameters: d.schema } } : format === 'mcp' ? { name: d.name, description: d.summary, inputSchema: d.schema } : { name: d.name, schema: d.schema }))),
    undo(): boolean { const e = journal.pop(); if (!e) return false; e.undo(); redoStack.push(e); emit('journalChange', { size: journal.length }); return true; },
    redo(): boolean { const e = redoStack.pop(); if (!e) return false; const undo = e.redo(); journal.push({ ...e, undo }); emit('journalChange', { size: journal.length }); return true; },
    getJournal: () => journal.map((e) => ({ id: e.id, label: e.label, origin: e.origin })),
  };

  const aiApi = {
    isEnabled: () => aiEnabled,
    getDisabledReason: () => disabledReason,
    enable() { aiEnabled = true; disabledReason = undefined; emit('aiStateChange', { enabled: true }); emit('catalogChange', {}); },
    disable(reason = 'AI was disabled at runtime') { aiEnabled = false; disabledReason = reason; emit('aiStateChange', { enabled: false, reason }); emit('catalogChange', {}); },
    grant(scope: Scope) { scopes.add(scope); emit('catalogChange', {}); },
    revoke(scope: Scope) { scopes.delete(scope); emit('catalogChange', {}); },
    getScopes: (): readonly Scope[] => [...scopes],
    getBoundary: () => ({ mode: boundary.mode, columns: [...boundary.columns], maxRows: boundary.maxRows, sharedColumns: boundaryColumns() }),
    setBoundary(next: BoundaryConfig) { boundary = { mode: next.mode ?? boundary.mode, columns: [...(next.columns ?? boundary.columns)], maxRows: next.maxRows ?? boundary.maxRows, maskers: next.maskers ?? boundary.maskers }; emit('catalogChange', {}); },
    buildContext, translate, confirm,
    /** Called with the exact payload before it reaches the provider; resolve false to cancel. */
    onBeforeContextSend(hook: (payload: ContextPayload) => Promise<boolean> | boolean) { approveHook = hook; },
    preview,
  };

  return { commands: commandsApi, ai: aiApi, on };
}

export type CommandKit<TRow extends object = object> = ReturnType<typeof createCommandKit<TRow>>;
