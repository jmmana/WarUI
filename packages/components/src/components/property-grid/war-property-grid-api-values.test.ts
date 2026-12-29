import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../index.js';
import {
  createPropertyGridApi,
  WarPropertyPathError,
} from './create-property-grid-api.js';
import { createGrid, getRow } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async () => {
  const value = {
    width: 1,
    id: 'a',
    font: { size: 2 },
    items: [{ name: 'x' }],
  };
  const grid = await createGrid({
    value,
    descriptors: {
      width: { validate: (v) => (Number(v) < 0 ? 'negative' : '') },
      id: { readOnly: true },
      font: { category: 'Look' },
    },
  });
  await new Promise((done) => setTimeout(done, 30));
  return { grid, api: createPropertyGridApi(grid) };
};

describe('values by path (PROP-A27-F12, F13)', () => {
  it('reads and writes, refusing what the rules refuse', async () => {
    const { grid, api } = await open();
    const seen = vi.fn();
    grid.addEventListener('war-value-change', seen);
    expect(api.getValue('items[0].name')).toBe('x');
    expect(() => api.getValue('nope.x')).toThrow(WarPropertyPathError);
    expect(api.getValue('nope', { strict: false })).toBeUndefined();
    expect(await api.setValue('width', -1)).toMatchObject({
      applied: false,
      errors: ['negative'],
    });
    expect((await api.setValue('id', 'b')).applied).toBe(false);
    expect((await api.setValue('id', 'b', { force: true })).applied).toBe(true);
    seen.mockClear();
    const quiet = await api.setValue('width', 5, { silent: true });
    expect(quiet).toEqual({ applied: true, value: 5, errors: [] });
    expect(seen).not.toHaveBeenCalled();
  });

  it('applies many at once, or none when atomic', async () => {
    const { api } = await open();
    const batches = vi.fn();
    api.on('changeBatch', batches);
    const map = { width: -3, 'font.size': 9 };
    const none = await api.setValues(map, { atomic: true });
    expect(none).toMatchObject({
      applied: false,
      errors: { width: 'negative' },
    });
    expect(api.getValue('font.size')).toBe(2);
    await api.setValues(map);
    expect(api.getValues(['width', 'font.size'])).toEqual({
      width: 1,
      'font.size': 9,
    });
    expect(batches).toHaveBeenCalledTimes(1);
  });
});

describe('navigation (PROP-A27-F14 to F16)', () => {
  it('opens, closes and focuses by path', async () => {
    const { grid, api } = await open();
    expect(api.isExpanded('gone')).toBe(false);
    await api.expandPath('font.size');
    expect(api.isExpanded('font')).toBe(true);
    await api.collapseAll();
    expect(
      await api.focusProperty('font.size', { expandAncestors: false }),
    ).toBe(false);
    expect(await api.focusProperty('font.size', { edit: true })).toBe(true);
    expect(getRow(grid, 'font', 'size').tabIndex).toBe(0);
    await api.collapsePath('font');
    expect(grid.shadowRoot!.activeElement).toBe(getRow(grid, 'font'));
    expect(await api.scrollIntoView('width', { expandAncestors: true })).toBe(
      true,
    );
  });
});
