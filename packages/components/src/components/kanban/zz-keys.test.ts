import { afterEach, expect, it, vi } from 'vitest';
import { createAdapter, findAll, mountBoard, readColumn, settle } from './__fixtures__/kanban-adapter.js';
afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });
const columns: any = [{ id: 'todo', title: 'To Do' }, { id: 'doing', title: 'Doing' }, { id: 'empty', title: 'Empty' }, { id: 'done', title: 'Done' }];
const cards: any = [...[1, 2, 3, 4].map((n) => ({ id: `t${n}`, title: `T${n}`, columnId: 'todo' })), ...[1, 2].map((n) => ({ id: `d${n}`, title: `D${n}`, columnId: 'doing' })), { id: 'z1', title: 'Z', columnId: 'done' }];
const mount = (o: any = {}): Promise<any> => mountBoard({ columns, cards, reorderable: true, ...o });
const active = (b: any) => b.shadowRoot.activeElement as HTMLElement | null;
const id = (b: any) => active(b)?.dataset['cardId'] ?? active(b)?.className ?? 'none';
const key = async (b: any, k: string, o: any = {}) => { const e = new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, cancelable: true, ...o }); (active(b) ?? b).dispatchEvent(e); await settle(b); return e; };
const at = (b: any, i: string) => findAll(b, `[data-card-id="${i}"]`)[0]!;
const live = (b: any) => [...b.shadowRoot.querySelectorAll('[aria-live]'), ...document.querySelectorAll('[aria-live]')].map((x: any) => x.textContent.trim()).filter(Boolean).join(' / ');
it('interior mode left with the mouse leaves no trap and no extra tab stops', async () => {
  const b = await mount({ editable: true, keyboard: { interiorFocusKey: 'F2' } }); at(b, 't1').focus(); await key(b, 'F2'); console.log('IN', active(b)?.tagName, active(b)?.className);
  const inner = active(b)!; at(b, 'd1').focus(); await settle(b); const stops = findAll(b, '[data-card-id="t1"] [tabindex="0"]').length; console.log('IN left stops', stops);
  inner.focus(); const e = await key(b, 'Tab'); console.log('IN tab prevented after a click', e.defaultPrevented); expect.soft(stops).toBe(0); expect(e.defaultPrevented).toBe(false);
});
it('Escape on a handle does not undo an old column move', async () => {
  const b = await mount({ columnReorderable: true, reorderable: true }); const h = () => findAll(b, '[data-column-id="todo"] [data-handle]')[0]!; if (!h()) { console.log('NO HANDLE'); return; }
  h().focus(); await key(b, 'ArrowRight'); const order = () => b.columns.map((c: any) => c.id).join(); console.log('COL', order()); at(b, 't1').focus(); await settle(b); h().focus(); await key(b, 'Escape'); console.log('COL esc later', order()); expect(order()).toBe('doing,todo,empty,done');
});
it('canDrop: throws, async, empty text', async () => {
  for (const [n, f] of [['throws', () => { throw new Error('app'); }], ['async false', async () => false], ['async true', async () => true], ['empty', () => ''], ['undefined', () => undefined], ['null', () => null]] as any) {
    document.body.replaceChildren(); const b = await mount({ canDrop: f }); const seen: any[] = []; b.addEventListener('war-move-blocked', (e: any) => seen.push(e.detail.message)); at(b, 't1').focus(); let err = ''; const h = (e: any) => { err = String(e.error ?? e.reason); e.preventDefault(); }; window.addEventListener('error', h); process.once('uncaughtException', () => {});
    try { await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); } catch (e) { err = 'T' + e; } window.removeEventListener('error', h);
    console.log('CAN', n, readColumn(b, 'doing').join(), JSON.stringify(seen), typeof seen[0], err, '|', live(b).slice(0, 160));
  }
});
it('canDrop: same answer for a pointer and the keyboard; card stays lifted', async () => {
  const b = await mount({ canDrop: (d: any) => (d.toColumnId === 'doing' ? 'Not today' : true) }); at(b, 't1').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); console.log('STAY', findAll(b, '[data-dragged]').length, live(b).slice(0, 200)); expect(findAll(b, '[data-dragged]').length).toBe(1); await key(b, 'Escape'); expect(readColumn(b, 'todo')).toEqual(['t1', 't2', 't3', 't4']);
  expect(await b.moveCard?.('t1', 'doing')).toBeFalsy();
});
it('undo of a removed card does not block the ones before', async () => {
  const b = await mount(); at(b, 't2').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); at(b, 't3').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); console.log('U0', readColumn(b, 'todo').join(), readColumn(b, 'doing').join());
  b.cards = b.cards.filter((c: any) => c.id !== 't3'); await settle(b); console.log('U1', await b.undo(), live(b).slice(0, 160)); await settle(b); console.log('U2', await b.undo()); await settle(b); console.log('U3', readColumn(b, 'todo').join(), readColumn(b, 'doing').join());
});
it('undo after the target column was deleted', async () => { const b = await mount(); at(b, 't2').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); b.columns = columns.filter((c: any) => c.id !== 'doing'); await settle(b); console.log('UC', await b.undo()); await settle(b); console.log('UC2', readColumn(b, 'todo').join(), id(b)); });
it('focus is kept in every kind of change', async () => {
  const run = async (n: string, change: (b: any) => void, o: any = {}) => { document.body.replaceChildren(); const b = await mount(o); const seen: any[] = []; b.addEventListener('war-focus-restored', (e: any) => seen.push(e.detail)); at(b, 't2').focus(); change(b); await settle(b); console.log('KEEP', n, id(b), document.activeElement?.tagName, JSON.stringify(seen)); expect.soft(document.activeElement).toBe(b); expect.soft(active(b)).not.toBeNull(); };
  await run('card removed', (b) => { b.cards = cards.filter((c: any) => c.id !== 't2'); });
  await run('column removed', (b) => { b.columns = columns.slice(1); });
  await run('all cards gone', (b) => { b.cards = []; });
  await run('all columns gone', (b) => { b.columns = []; b.cards = []; });
  await run('new data', (b) => { b.cards = [{ id: 'n1', title: 'N', columnId: 'todo' }]; });
  await run('moved by the app', (b) => { b.cards = cards.map((c: any) => (c.id === 't2' ? { ...c, columnId: 'done' } : c)); });
  await run('collapsed', (b) => { b.collapsedColumnIds = ['todo']; });
  await run('search', (b) => { b.searchText = 'zzz'; b.search = 'zzz'; });
  await run('to grid', (b) => { b.keyboard = { semantics: 'grid' }; });
  await run('header strategy', (b) => { b.cards = cards.filter((c: any) => c.id !== 't2'); }, { keyboard: { focusRestoreStrategy: 'column-header' } });
});
it('grid mode: roles, move, long list, empty', async () => {
  const many = Array.from({ length: 300 }, (_, i) => ({ id: `m${i}`, title: `M${i}`, columnId: 'todo' })); const b = await mount({ cards: many, keyboard: { semantics: 'grid' }, selectionMode: 'multiple' }); const grid = findAll(b, '[role="grid"]'); console.log('GRID', grid.length, findAll(b, '[role="row"]').length, grid[0]?.getAttribute('aria-rowcount'), [...new Set([...grid[0]!.children].map((c) => c.getAttribute('role')))].join()); expect(findAll(b, '.war-kanban-cards li').length).toBe(0);
  at(b, 'm0').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); console.log('GRID moved', readColumn(b, 'doing').join()); expect(readColumn(b, 'doing')).toEqual(['m0']);
});
it('navigation off: arrows left alone, every card a stop', async () => { const b = await mount({ keyboard: { navigation: false } }); at(b, 't1').focus(); const e = await key(b, 'ArrowDown'); console.log('OFF', e.defaultPrevented, id(b), findAll(b, '[data-card-id][tabindex="0"]').length); expect(e.defaultPrevented).toBe(false); expect(findAll(b, '[data-card-id][tabindex="0"]').length).toBe(7); });
it('timeout: rolls back once, a late yes changes nothing, focus elsewhere is left alone', async () => {
  let ok: any; const b = await mount({ moveTimeout: 30 }); const seen: string[] = []; for (const n of ['war-move-timeout', 'war-change-rollback', 'war-change-rejected']) b.addEventListener(n, () => seen.push(n)); b.addEventListener('war-card-move', (e: any) => e.detail.waitUntil?.(new Promise((r) => (ok = r)))); at(b, 't1').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); console.log('TO busy', at(b, 't1').getAttribute('aria-busy')); await new Promise((r) => setTimeout(r, 60)); await settle(b); console.log('TO', seen.join(), readColumn(b, 'todo').join()); ok?.(true); await settle(b); console.log('TO late', readColumn(b, 'todo').join(), readColumn(b, 'doing').join());
});
it('adapter save with a timeout', async () => { const adapter = createAdapter({ moveItem: vi.fn(() => new Promise(() => {})) } as any); const b: any = await mountBoard({ dataAdapter: adapter as any, reorderable: true, moveTimeout: 30, columns: [{ id: 'todo', title: 'To Do' }, { id: 'done', title: 'Done' }] } as any); at(b, 'a').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); await new Promise((r) => setTimeout(r, 60)); await settle(b); console.log('AD', readColumn(b, 'todo').join(), readColumn(b, 'done').join()); expect(readColumn(b, 'todo')).toEqual(['a']); });
it('odd options do not break keys', async () => { for (const k of [{ pageSize: 0 }, { pageSize: NaN }, { pageSize: -4 }, { historyLimit: 0 }, { historyLimit: -1 }, { horizontalTargetStrategy: 'x' }, { semantics: 'x' }]) { document.body.replaceChildren(); const b = await mount({ keyboard: k }); at(b, 't1').focus(); await key(b, 'PageDown'); const p = id(b); await key(b, 'ArrowRight'); console.log('OPT', JSON.stringify(k), p, id(b)); at(b, 't1').focus(); await key(b, ' '); await key(b, 'ArrowRight'); await key(b, ' '); expect.soft(readColumn(b, 'doing')).toContain('t1'); await b.undo(); await settle(b); } });
it('Escape twice clears the selection; Shift+arrows shrink it again', async () => { const b = await mount({ selectionMode: 'multiple' }); at(b, 't1').focus(); await key(b, 'ArrowDown', { shiftKey: true }); await key(b, 'ArrowDown', { shiftKey: true }); console.log('SEL', b.selectedIds.join()); await key(b, 'ArrowUp', { shiftKey: true }); console.log('SEL2', b.selectedIds.join()); await key(b, ' '); await key(b, 'Escape'); const kept = b.selectedIds.join(); await key(b, 'Escape'); console.log('SEL3', kept, '|', b.selectedIds.join()); expect(b.selectedIds).toEqual([]); });
