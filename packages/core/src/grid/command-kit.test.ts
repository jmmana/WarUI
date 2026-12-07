// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { AiDisabledError, createCommandKit, mountAiLauncher, mountCommandPalette, type AiProviderAdapter, type CommandKitOptions, type ContextPayload } from './command-kit.exports.js';

type Row = { id: string; name: string; qty: number; secret: string };
const rows: Row[] = Array.from({ length: 20 }, (_, i) => ({ id: `r${i}`, name: `n${i}`, qty: i, secret: `s${i}` }));
const mk = () => createGrid<Row>({ rows: rows.map((r) => ({ ...r })), columns: [{ id: 'name', field: 'name', width: 100 }, { id: 'qty', field: 'qty' }, { id: 'secret', field: 'secret' }], getRowId: (r) => r.id, defaultColDef: { sortable: true }, batching: 'sync' });
const kitFor = (o: CommandKitOptions = {}) => { const grid = mk(); return { grid, kit: createCommandKit(grid, o) }; };
afterEach(() => { document.body.replaceChildren(); });

describe('AI off by default (A27-F01)', () => {
  it('is disabled with a reason, makes no provider call, and renders no AI UI', async () => {
    const translate = vi.fn();
    const { kit } = kitFor({ ai: { provider: { translate } } });
    expect(kit.ai.isEnabled()).toBe(false);
    expect(kit.ai.getDisabledReason()).toMatch(/off by default/);
    expect(() => kit.ai.buildContext('x')).toThrow(AiDisabledError);
    expect(await kit.ai.translate('sort')).toMatchObject({ ok: false, code: 'DISABLED' });
    expect(translate).not.toHaveBeenCalled();
    const host = document.createElement('div');
    document.body.append(host);
    const launcher = mountAiLauncher(host, kit);
    expect(host.children).toHaveLength(0);
    const seen: unknown[] = [];
    kit.on('aiStateChange', (e) => seen.push(e));
    kit.ai.enable();
    expect(host.querySelectorAll('button')).toHaveLength(1);
    kit.ai.disable();
    expect(host.children).toHaveLength(0);
    expect(seen).toMatchObject([{ enabled: true }, { enabled: false }]);
    launcher.destroy();
  });
  it('the grid core never imports the AI or command modules', () => {
    const core = readFileSync(resolve(process.cwd(), 'src/grid/create-grid.ts'), 'utf8');
    expect(core).not.toMatch(/command-kit|command-palette|command-schema/);
  });
});

describe('structured commands, validation and catalogue (A27-F02, F03, F04)', () => {
  it('executes with dry run predicting the same counts, and works with AI disabled', async () => {
    const { grid, kit } = kitFor();
    const dry = await kit.commands.execute({ op: 'selectRows', rowIds: ['r1', 'r2', 'nope'] }, { dryRun: true });
    expect(grid.getSelectedCount()).toBe(0);
    const real = await kit.commands.execute({ op: 'selectRows', rowIds: ['r1', 'r2', 'nope'] });
    expect(dry).toMatchObject({ ok: true, dryRun: true, predicted: { affectedRows: 2 } });
    expect(real.ok && real.predicted).toEqual(dry.ok && dry.predicted);
    expect(grid.getSelectedCount()).toBe(2);
    expect(kit.commands.canExecute({ op: 'clearSort' })).toBe(true);
  });
  it('rejects with JSON pointer, keyword and message, never mutating, and validates column names', async () => {
    const { grid, kit } = kitFor();
    const rejected = vi.fn();
    kit.on('commandRejected', rejected);
    const bad = await kit.commands.execute({ op: 'sort', columns: [{ columnId: 'nope', direction: 'up' }], extra: 1 });
    expect(bad).toMatchObject({ ok: false, code: 'VALIDATION' });
    const errors = bad.ok ? [] : bad.errors ?? [];
    expect(errors.map((e) => `${e.pointer}:${e.keyword}`).sort()).toEqual(['/columns/0/columnId:enum', '/columns/0/direction:enum', '/extra:additionalProperties']);
    expect(errors.every((e) => e.message.length > 0)).toBe(true);
    expect(grid.getSortModel()).toHaveLength(0);
    expect(rejected).toHaveBeenCalled();
    expect(kit.commands.validate({ op: 'nope' }).ok).toBe(false);
    expect(kit.commands.validate({ op: 'setColumnWidth', columnId: 'name', width: 5 }).errors[0]?.keyword).toBe('minimum');
    const lenient = createCommandKit(mk(), { commands: { allowAdditionalProperties: true } });
    expect(lenient.commands.validate({ op: 'clearSort', extra: 1 }).ok).toBe(true);
  });
  it('catalogue lists ops, exports deterministic definitions and reflects boundary columns', () => {
    const { kit } = kitFor({ ai: { enabled: true, permissions: { scopes: ['view:write'] }, dataBoundary: { columns: ['name'] } } });
    expect(kit.commands.list().map((c) => c.name)).toContain('sort');
    const a = JSON.stringify(kit.commands.exportToolDefinitions('openai'));
    expect(JSON.stringify(kit.commands.exportToolDefinitions('openai'))).toBe(a);
    const sortSchema = kit.commands.getSchema('sort', { origin: 'ai' }) as { properties: { columns: { items: { properties: { columnId: { enum: string[] } } } } } };
    expect(sortSchema.properties.columns.items.properties.columnId.enum).toEqual(['name']);
    expect(kit.commands.list({ origin: 'ai' }).map((c) => c.name)).not.toContain('updateCells');
    const changes = vi.fn();
    kit.on('catalogChange', changes);
    kit.ai.grant('data:write');
    expect(kit.commands.list({ origin: 'ai' }).map((c) => c.name)).toContain('updateCells');
    expect(changes).toHaveBeenCalled();
    expect(Object.keys(kit.commands.exportToolDefinitions('mcp') as object[]).length).toBeGreaterThan(0);
  });
});

describe('command palette (A27-F05)', () => {
  it('works without AI, validates before running, closes on Escape restoring focus, and rejects reserved shortcuts', async () => {
    const { grid, kit } = kitFor();
    const host = document.createElement('div');
    const cell = document.createElement('button');
    document.body.append(cell, host);
    cell.focus();
    const done: { ok: boolean }[] = [];
    const palette = mountCommandPalette(host, kit, {
      entries: [{ label: 'Sort by name', command: { op: 'sort', columns: [{ columnId: 'name', direction: 'asc' }] } }, { label: 'Broken command', command: { op: 'sort', columns: [] } }],
      onPaletteCommand: (i) => done.push(i),
    });
    expect(() => mountCommandPalette(host, kit, { entries: [], shortcut: 'Mod+C' })).toThrow(/reserved/);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    const input = host.querySelector('input') as HTMLInputElement;
    expect((host.querySelector('[role=dialog]') as HTMLElement).hidden).toBe(false);
    expect(document.activeElement).toBe(input);
    input.value = 'broken';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await Promise.resolve();
    expect(done[0]?.ok).toBe(false);
    input.value = 'sort';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await new Promise((r) => setTimeout(r, 5));
    expect(grid.getSortModel()).toMatchObject([{ columnId: 'name', direction: 'asc' }]);
    expect((host.querySelector('[role=dialog]') as HTMLElement).hidden).toBe(true);
    expect(document.activeElement).toBe(cell);
    palette.open();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.activeElement).toBe(cell);
    palette.destroy();
  });
});

describe('permissions and data boundary (A27-F06, F07)', () => {
  it('has empty AI scopes by default, denies out-of-scope commands before execution and respects the developer bypass option', async () => {
    const { grid, kit } = kitFor({ ai: { enabled: true, dataBoundary: { columns: ['name', 'qty'] } } });
    const denied = vi.fn();
    kit.on('permissionDenied', denied);
    expect(kit.ai.getScopes()).toEqual([]);
    const r = await kit.commands.execute({ op: 'clearSort' }, { origin: 'ai' });
    expect(r).toMatchObject({ ok: false, code: 'PERMISSION' });
    expect(denied).toHaveBeenCalledTimes(1);
    expect(grid.getSortModel()).toHaveLength(0);
    kit.ai.grant('view:write');
    expect((await kit.commands.execute({ op: 'clearSort' }, { origin: 'ai' })).ok).toBe(true);
    kit.ai.revoke('view:write');
    expect((await kit.commands.execute({ op: 'clearSort' }, { origin: 'ai' })).ok).toBe(false);
    expect((await kit.commands.execute({ op: 'clearSort' })).ok).toBe(true);
    const strict = createCommandKit(mk(), { ai: { enabled: true, permissions: { bypassForDeveloper: false } } });
    expect((await strict.commands.execute({ op: 'clearSort' })).ok).toBe(false);
  });
  it('shares no cell values by default; excluded columns vanish from context and schemas; maskers replace raw values; changes apply next request', () => {
    const { kit } = kitFor({ ai: { enabled: true, dataBoundary: { columns: ['name', 'qty'], maxRows: 0 } } });
    expect(kit.ai.buildContext('hi').rows).toEqual([]);
    kit.ai.setBoundary({ maxRows: 2, maskers: { name: () => '***' } });
    const ctx = kit.ai.buildContext('hi');
    expect(ctx.rows).toEqual([{ name: '***', qty: 0 }, { name: '***', qty: 1 }]);
    expect(ctx.json).not.toContain('secret');
    expect(ctx.json).not.toContain('s1');
    expect(kit.ai.getBoundary().sharedColumns).toEqual(['name', 'qty']);
    kit.ai.setBoundary({ mode: 'exclude', columns: ['secret'] });
    expect(kit.ai.getBoundary().sharedColumns).toEqual(['name', 'qty']);
    expect(kit.commands.validate({ op: 'groupBy', columns: ['secret'] }, { origin: 'ai' }).ok).toBe(false);
  });
});

describe('context inspector and provider adapter (A27-F08, F12)', () => {
  const payloads: ContextPayload[] = [];
  const adapter = (delay = 0, commands: unknown[] = [{ op: 'clearSort' }]): AiProviderAdapter => ({ translate: (payload, signal) => new Promise((resolve, reject) => { payloads.push(payload); signal.addEventListener('abort', () => reject(new Error('aborted'))); setTimeout(() => resolve({ commands }), delay); }) });
  it('shows the exact payload with its byte size, and cancel means zero provider calls', async () => {
    payloads.length = 0;
    const provider = adapter();
    const spy = vi.spyOn(provider, 'translate');
    const { kit } = kitFor({ ai: { enabled: true, provider, requireContextApproval: true, dataBoundary: { columns: ['name'], maxRows: 1 } } });
    let shown: ContextPayload | undefined;
    kit.ai.onBeforeContextSend((p) => { shown = p; return false; });
    expect(await kit.ai.translate('go')).toMatchObject({ ok: false, code: 'CANCELLED' });
    expect(spy).not.toHaveBeenCalled();
    expect(shown?.bytes).toBe(new TextEncoder().encode(shown?.json ?? '').length);
    kit.ai.onBeforeContextSend(() => true);
    await kit.ai.translate('go');
    expect(payloads[0]?.json).toBe(shown?.json.replace('"go"', '"go"'));
  });
  it('validates adapter output like any command, discards late responses and honours abort', async () => {
    const { kit } = kitFor({ ai: { enabled: true, provider: adapter(0, [{ op: 'clearSort' }, { op: 'drop table' }]) } });
    const r = await kit.ai.translate('x');
    expect(r.commands).toEqual([{ op: 'clearSort' }]);
    expect(r.rejected).toHaveLength(1);
    const slow = kitFor({ ai: { enabled: true, provider: adapter(30) } }).kit;
    const first = slow.ai.translate('a');
    const second = slow.ai.translate('b');
    expect((await first).code).toBe('ABORTED');
    expect((await second).ok).toBe(true);
    const ctrl = new AbortController();
    const aborted = kitFor({ ai: { enabled: true, provider: adapter(50) } }).kit.ai.translate('c', { signal: ctrl.signal });
    ctrl.abort();
    expect((await aborted).code).toBe('PROVIDER_ERROR');
    const failing = kitFor({ ai: { enabled: true, provider: { translate: () => Promise.reject(new Error('down')) } } }).kit;
    const onErr = vi.fn();
    failing.on('providerError', onErr);
    expect((await failing.ai.translate('z')).code).toBe('PROVIDER_ERROR');
    expect(onErr).toHaveBeenCalled();
  });
});

describe('confirmation, journal and batches (A27-F09, F10, F11)', () => {
  const edit = (rowId: string, value: unknown) => ({ op: 'updateCells', edits: [{ rowId, columnId: 'name', value }] });
  it('AI mutations require confirmation, reject changes nothing, preview is paginated, and changed data invalidates', async () => {
    let approve = false;
    const renderer = vi.fn(() => Promise.resolve(approve));
    const { grid, kit } = kitFor({ ai: { enabled: true, permissions: { scopes: ['data:write'] }, dataBoundary: { columns: ['name'] }, confirmationRenderer: renderer } });
    expect(await kit.commands.execute(edit('r1', 'X'), { origin: 'ai' })).toMatchObject({ ok: false, code: 'REJECTED' });
    expect(grid.getRowById('r1')?.data.name).toBe('n1');
    approve = true;
    expect((await kit.commands.execute(edit('r1', 'X'), { origin: 'ai' })).ok).toBe(true);
    expect(grid.getRowById('r1')?.data.name).toBe('X');
    const big = kit.ai.preview([{ op: 'updateCells', edits: Array.from({ length: 250 }, (_, i) => ({ rowId: 'r2', columnId: 'name', value: i })) }]);
    expect([big.total, big.pages, big.page(2).length]).toEqual([250, 3, 50]);
    expect((await kit.commands.execute(edit('r3', 'Y'))).ok).toBe(true);
    const sneaky = vi.fn(() => { grid.setRows(grid.getState().rows.map((r) => (r.id === 'r4' ? { ...r, name: 'changed meanwhile' } : r))); return true; });
    const k2 = createCommandKit(grid, { ai: { enabled: true, permissions: { scopes: ['data:write'] }, dataBoundary: { columns: ['name'] }, confirmationRenderer: sneaky } });
    expect(await k2.commands.execute(edit('r4', 'Z'), { origin: 'ai' })).toMatchObject({ ok: false, code: 'INVALIDATED' });
    expect(grid.getRowById('r4')?.data.name).toBe('changed meanwhile');
  });
  it('journal undoes view ops and mutations exactly, honours journalLimit and redoes', async () => {
    const { grid, kit } = kitFor({ commands: { journalLimit: 2 } });
    await kit.commands.execute({ op: 'sort', columns: [{ columnId: 'qty', direction: 'desc' }] });
    await kit.commands.execute({ op: 'setColumnWidth', columnId: 'name', width: 222 });
    await kit.commands.execute(edit('r1', 'Edited'));
    expect(kit.commands.getJournal()).toHaveLength(2);
    expect(JSON.stringify(kit.commands.getJournal())).not.toContain('Edited');
    expect(kit.commands.undo()).toBe(true);
    expect(grid.getRowById('r1')?.data.name).toBe('n1');
    expect(kit.commands.undo()).toBe(true);
    expect(grid.getColumns().find((c) => c.id === 'name')?.width).toBe(100);
    expect(kit.commands.undo()).toBe(false);
    expect(kit.commands.redo()).toBe(true);
    expect(grid.getColumns().find((c) => c.id === 'name')?.width).toBe(222);
    await kit.commands.execute({ op: 'groupBy', columns: ['name'] });
    expect(kit.commands.undo()).toBe(true);
    expect(grid.getGroupBy()).toEqual([]);
  });
  it('atomic batches leave state unchanged on failure, report each step, ask one combined confirmation and undo as one', async () => {
    const renderer = vi.fn(() => Promise.resolve(true));
    const { grid, kit } = kitFor({ ai: { enabled: true, permissions: { scopes: ['data:write', 'view:write'] }, dataBoundary: { columns: ['name', 'qty'] }, confirmationRenderer: renderer } });
    const bad = await kit.commands.executeBatch([{ op: 'sort', columns: [{ columnId: 'qty', direction: 'asc' }] }, { op: 'setColumnWidth', columnId: 'nope', width: 100 }]);
    expect(bad.ok).toBe(false);
    expect(bad.steps.map((s) => s.status)).toEqual(['skipped', 'failed']);
    expect(grid.getSortModel()).toHaveLength(0);
    const good = await kit.commands.executeBatch([{ op: 'sort', columns: [{ columnId: 'qty', direction: 'desc' }] }, edit('r5', 'B1'), edit('r6', 'B2')], { origin: 'ai' });
    expect(good.ok).toBe(true);
    expect(good.steps.map((s) => s.status)).toEqual(['applied', 'applied', 'applied']);
    expect(renderer).toHaveBeenCalledTimes(1);
    expect(kit.commands.getJournal()).toHaveLength(1);
    kit.commands.undo();
    expect(grid.getSortModel()).toHaveLength(0);
    expect([grid.getRowById('r5')?.data.name, grid.getRowById('r6')?.data.name]).toEqual(['n5', 'n6']);
    const lenient = await kit.commands.executeBatch([{ op: 'clearSort' }, { op: 'nope' }], { atomic: false });
    expect(lenient.ok).toBe(false);
    expect(lenient.steps.map((s) => s.status)).toEqual(['applied', 'failed']);
  });
});
