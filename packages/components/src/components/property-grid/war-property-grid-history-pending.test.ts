import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createGrid, getRoot } from './property-grid-test-utils.js';
import type { ChangeDecision } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  setDevMode(false);
  vi.restoreAllMocks();
});

describe('war-property-grid history while a check is pending', () => {
  it('PROP-A16-F18 records what the value was when the check answered', async () => {
    let answer: (decision: ChangeDecision) => void = () => {};
    let isSlow = false;
    const grid = await createGrid({
      value: { width: 1 },
      beforeChange: () =>
        isSlow
          ? new Promise<ChangeDecision>((done) => (answer = done))
          : 'accept',
    });
    const width = () => (grid.value as { width: number }).width;
    await grid.setValue('width', 2);
    isSlow = true;
    const pending = grid.setValue('width', 3);
    await grid.undo();
    expect(width()).toBe(1);
    answer('accept');
    await pending;
    expect(width()).toBe(3);
    await grid.undo();
    expect(width()).toBe(1);
  });
});

describe('war-property-grid history edges', () => {
  it('PROP-A16-F09 warns about a commit without a begin', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({ value: { width: 1 } });
    expect(await grid.commitTransaction()).toBe(false);
    expect(warn.mock.calls.join(' ')).toContain('no transaction is open');
    expect(grid.getHistoryLength()).toBe(0);
  });

  it('PROP-A16-F15 reveals a row that virtual rows had not drawn', async () => {
    const value = Object.fromEntries(
      Array.from({ length: 300 }, (_, i) => [`p${i}`, i]),
    );
    const grid = await createGrid({
      value,
      virtualization: true,
      history: { revealOnUndo: true, focusOnUndo: 'row' },
    });
    await grid.setValue('p250', 0);
    const find = () => getRoot(grid).querySelector(`[data-row='["p250"]']`);
    expect(find()).toBeNull();
    await grid.undo();
    await vi.waitFor(() => expect(getRoot(grid).activeElement).toBe(find()));
    expect(find()?.getAttribute('part')).toContain('revealed');
  });
});
