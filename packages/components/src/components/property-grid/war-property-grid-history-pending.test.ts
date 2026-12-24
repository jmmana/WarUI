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
  it('PROP-A16-F18 queues an undo asked while a check is pending', async () => {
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
    await grid.setValue('width', 2, { record: true });
    isSlow = true;
    const pending = grid.setValue('width', 3, { record: true });
    // Queued: the undo waits for the answer, and then takes that commit back.
    const undone = grid.undo();
    await new Promise((done) => setTimeout(done));
    expect(width()).toBe(2);
    answer('accept');
    expect(await pending).toBe(true);
    expect(await undone).toBe(true);
    expect(width()).toBe(2);
    await grid.undo();
    expect(width()).toBe(1);
  });

  it('PROP-A16-F18 records what the value was when the check answered', async () => {
    let answer: (decision: ChangeDecision) => void = () => {};
    const value = { width: 1 };
    const grid = await createGrid({
      value,
      updateStrategy: 'mutate',
      beforeChange: () =>
        new Promise<ChangeDecision>((done) => (answer = done)),
    });
    const pending = grid.setValue('width', 3, { record: true });
    value.width = 9;
    grid.refresh();
    answer('accept');
    await pending;
    await grid.undo();
    expect(value.width).toBe(9);
  });

  it('PROP-A16-F22 does not wait for a check that a newer commit replaced', async () => {
    const answers: ((decision: ChangeDecision) => void)[] = [];
    const grid = await createGrid({
      value: { width: 1 },
      beforeChange: () =>
        new Promise<ChangeDecision>((done) => answers.push(done)),
    });
    void grid.setValue('width', 2, { record: true });
    const second = grid.setValue('width', 3, { record: true });
    const undone = grid.undo();
    answers[1]!('accept');
    expect(await second).toBe(true);
    expect(await undone).toBe(true);
    expect(grid.value).toEqual({ width: 1 });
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
    await grid.setValue('p250', 0, { record: true });
    const find = () => getRoot(grid).querySelector(`[data-row='["p250"]']`);
    expect(find()).toBeNull();
    await grid.undo();
    await vi.waitFor(() => expect(getRoot(grid).activeElement).toBe(find()));
    expect(find()?.getAttribute('part')).toContain('revealed');
  });
});
