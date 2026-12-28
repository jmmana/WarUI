import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: { timeout: 30, token: 'abc', port: 80 },
    descriptors: {
      timeout: { defaultValue: 10 },
      token: { editor: 'password' },
    },
    inlineDiff: 'strikethrough',
    ...props,
  });
  await grid.updateComplete;
  return grid;
};

const getOld = (grid: WarPropertyGrid, key: string) =>
  getRow(grid, key).querySelector('[part="previous"]');

const write = async (grid: WarPropertyGrid, key: string, value: unknown) => {
  await grid.setValue(key, value);
  await grid.updateComplete;
};

describe('war-property-grid: inline diff', () => {
  it('shows nothing on a clean row', async () => {
    const grid = await open();
    expect(getOld(grid, 'timeout')).toBeNull();
  });

  it('strikes the original and says it in words', async () => {
    const grid = await open();
    await write(grid, 'timeout', 60);
    const old = getOld(grid, 'timeout')!;
    expect(old.querySelector('s')!.textContent).toBe('30');
    expect(old.textContent).toContain('previously 30');
    const editor = getRow(grid, 'timeout').querySelector('input')!;
    expect(editor.getAttribute('aria-describedby')).toContain(old.id);
  });

  it('compares with the default when asked', async () => {
    const grid = await open({ diffAgainst: 'default' });
    expect(getOld(grid, 'timeout')!.textContent).toContain('previously 10');
  });

  it('masks a password and does not hand it to the formatter', async () => {
    const seen: unknown[] = [];
    const grid = await open({
      diffFormatter: (value) => (seen.push(value), `<${String(value)}>`),
    });
    await write(grid, 'token', 'new');
    await write(grid, 'port', 81);
    expect(getOld(grid, 'token')!.textContent).not.toContain('abc');
    expect(getOld(grid, 'port')!.textContent).toContain('<80>');
    expect(seen).not.toContain('abc');
  });

  it('is a tooltip, a second line or off', async () => {
    const grid = await open({ inlineDiff: 'tooltip' });
    await write(grid, 'port', 81);
    expect(getOld(grid, 'port')!.getAttribute('role')).toBe('tooltip');
    grid.inlineDiff = 'secondLine';
    await grid.updateComplete;
    expect(getOld(grid, 'port')!.classList).toContain('secondLine');
    grid.inlineDiff = 'off';
    await grid.updateComplete;
    expect(getOld(grid, 'port')).toBeNull();
  });
});
