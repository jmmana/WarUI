import { describe, expect, it } from 'vitest';
import { placePagers, reloadPage, syncPagers } from './pager-layout.js';

describe('GRID-A19-F36 pager placement and reload', () => {
  it('renders top, bottom or both and keeps both in sync', () => {
    expect(placePagers().map((p) => p.where)).toEqual(['bottom']);
    expect(placePagers({ position: 'both' }).map((p) => p.where)).toEqual([
      'top',
      'bottom',
    ]);
    const [a, b] = syncPagers({ page: 3, pageSize: 25 }, 2);
    expect(a).toEqual(b);
  });
  it('aligns with logical start and end so RTL works', () => {
    expect(placePagers({ align: 'start' })[0]).toMatchObject({
      justify: 'flex-start',
      startEdge: 'left',
    });
    expect(placePagers({ align: 'start', rtl: true })[0]).toMatchObject({
      justify: 'flex-start',
      startEdge: 'right',
    });
    expect(placePagers({ align: 'end' })[0]!.justify).toBe('flex-end');
    expect(placePagers({ align: 'center', showReload: true })[0]).toMatchObject(
      { justify: 'center', reloadButton: true },
    );
  });
  it('reloads the current page, keeping selection where possible and reporting errors', async () => {
    let restored: readonly string[] = [];
    const events: boolean[] = [];
    const ok = await reloadPage(2, {
      fetchPage: () => Promise.resolve(),
      selection: () => ['a', 'b'],
      rowsAfterReload: () => ['b', 'c'],
      restoreSelection: (ids) => void (restored = ids),
      onPagerReload: (e) => events.push(e.ok),
    });
    expect(ok).toEqual({ ok: true, kept: ['b'] });
    expect(restored).toEqual(['b']);
    const bad = await reloadPage(2, {
      fetchPage: () => Promise.reject(new Error('offline')),
      selection: () => ['a'],
      rowsAfterReload: () => [],
      restoreSelection: () => undefined,
      onPagerReload: (e) => events.push(e.ok),
    });
    expect(bad).toEqual({ ok: false, kept: ['a'], error: 'offline' });
    expect(events).toEqual([true, false]);
  });
});
