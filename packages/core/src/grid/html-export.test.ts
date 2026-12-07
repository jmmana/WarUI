import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { exportHtml } from './html-export.js';
import { ServerExportError } from './server-export.js';

interface Row {
  readonly id: number;
  readonly name: string;
  readonly team: string;
  readonly total: number;
}
const rows: Row[] = [
  { id: 1, name: 'Ada "A" <3', team: 'A', total: 10 },
  { id: 2, name: 'Bo & Co', team: 'B', total: 20.5 },
];
const make = (extra: object = {}) =>
  createGrid<Row>({
    rows,
    columns: [
      { id: 'id', field: 'id', header: 'Id', exportType: 'number' },
      { id: 'name', field: 'name', header: 'Name' },
      { id: 'team', field: 'team', header: 'Team' },
      { id: 'total', field: 'total', header: 'Total', exportType: 'number' },
    ],
    ...extra,
  });

afterEach(() => vi.restoreAllMocks());

describe('HTML export (F48)', () => {
  it('writes a self-contained, escaped document with semantic table markup', async () => {
    const { text } = await exportHtml(make(), { title: 'People <report>' });
    expect(text).toMatch(/^<!doctype html>/u);
    expect(text).toContain('<title>People &lt;report&gt;</title>');
    expect(text).toContain('<caption>People &lt;report&gt;</caption>');
    expect(text).toContain('<th scope="col">Name</th>');
    expect(text).toContain('Ada &quot;A&quot;');
    expect(text).toContain('Bo &amp; Co');
    expect(text).toContain('<td class="end">20.5</td>');
    expect(text).not.toMatch(/<script|<link|https?:\/\//u);
    expect(text).toContain('<style>');
  });
  it('can omit styles and return only the table', async () => {
    const plain = await exportHtml(make(), { styled: false, fragment: true });
    expect(plain.text?.startsWith('<table>')).toBe(true);
    expect(plain.text).not.toContain('<style>');
  });
  it('keeps grouped headers (colspan, rowspan, scopes)', async () => {
    const grid = make();
    const out = await grid.runExport({
      format: 'html',
      output: 'string',
      headerGroups: [{ id: 'who', header: 'Who', children: ['id', 'name'] }],
    } as never);
    expect(out.text).toContain('colspan="2"');
    expect(out.text).toContain('scope="colgroup"');
  });
});

describe('export preview tab (F53)', () => {
  it('opens previewable formats in a new tab and releases the blob after load', async () => {
    const listeners: Record<string, () => void> = {};
    const tab = { opener: 1, addEventListener: (n: string, f: () => void) => (listeners[n] = f) };
    const open = vi.spyOn(window, 'open').mockReturnValue(tab as never);
    URL.createObjectURL = vi.fn(() => 'blob:x');
    const revoke = (URL.revokeObjectURL = vi.fn());
    const result = await make().runExport({ format: 'html', output: 'tab' } as never);
    expect(open).toHaveBeenCalledWith('blob:x', '_blank');
    expect(result.warnings).toEqual([]);
    expect(tab.opener).toBeNull();
    expect(revoke).not.toHaveBeenCalled();
    listeners.load?.();
    expect(revoke).toHaveBeenCalledWith('blob:x');
  });
  it('offers a download when the pop-up is blocked and for unpreviewable formats', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    URL.createObjectURL = vi.fn(() => 'blob:y');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const blocked = await make().runExport({ format: 'html', output: 'tab' } as never);
    expect(blocked.warnings.map((w) => w.code)).toContain('popup-blocked');
    expect(click).toHaveBeenCalledTimes(1);
    const csv = await make().runExport({ format: 'csv', output: 'tab' } as never);
    expect(csv.warnings.map((w) => w.code)).toContain('preview-unsupported');
    expect(click).toHaveBeenCalledTimes(2);
  });
});

describe('server export (F52)', () => {
  it('describes the view and posts it with merge options unchanged', async () => {
    const grid = make();
    grid.setSort([{ columnId: 'name', direction: 'desc' }]);
    const state = grid.getExportState({ filter: { team: 'A' } });
    expect(state.columns.map((c) => c.id)).toEqual(['id', 'name', 'team', 'total']);
    expect(state.filter).toEqual({ team: 'A' });
    expect(state.rowCount).toBe(2);
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
    const calls: { body: string; headers: Record<string, string> }[] = [];
    const fetchMock = vi.fn((_url: string, init: RequestInit) => {
      calls.push({ body: init.body as string, headers: init.headers as Record<string, string> });
      return Promise.resolve(new Response('PDFDATA', { status: 200, headers: { 'content-disposition': 'attachment; filename="merged.pdf"' } }));
    });
    const events: string[] = [];
    grid.on('serverExportStart', () => events.push('start'));
    grid.on('serverExportEnd', (e) => events.push(e.ok ? 'ok' : 'fail'));
    const delivered: string[] = [];
    const result = await grid.exportOnServer({
      url: 'https://api.example/export', format: 'pdf', merge: { appendTo: 'contract-1' }, headers: { authorization: 'Bearer t' },
      fetch: fetchMock as never, deliver: (_b, name) => delivered.push(name),
    });
    const body = JSON.parse(calls[0]!.body) as { merge: unknown; state: { mode: string } };
    expect(body.merge).toEqual({ appendTo: 'contract-1' });
    expect(body.state.mode).toBe('rows');
    expect(calls[0]!.headers.authorization).toBe('Bearer t');
    expect(result.fileName).toBe('merged.pdf');
    expect(delivered).toEqual(['merged.pdf']);
    expect(events).toEqual(['start', 'ok']);
  });
  it('reports server and network errors and leaves the grid usable', async () => {
    const grid = make();
    const ends: boolean[] = [];
    grid.on('serverExportEnd', (e) => ends.push(e.ok));
    await expect(grid.exportOnServer({ url: 'x', format: 'csv', fetch: (() => Promise.resolve(new Response('no', { status: 500 }))) })).rejects.toThrow(ServerExportError);
    await expect(grid.exportOnServer({ url: 'x', format: 'csv', fetch: (() => Promise.reject(new TypeError('offline'))) })).rejects.toThrow(/offline/u);
    expect(ends).toEqual([false, false]);
    expect(grid.getVisibleRows()).toHaveLength(2);
    expect(() => grid.getExportState({ maxRows: 1 })).toThrow(RangeError);
    expect(grid.getExportState({ mode: 'query' }).rows).toBeUndefined();
  });
});
