import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const descriptors = {
  margin: { type: 'number', label: 'Margin', defaultValue: 10 },
  size: { type: 'number', label: 'Size', defaultValue: 4 },
  title: { type: 'string', label: 'Title' },
  tags: { label: 'Tags', defaultValue: ['a'] },
  locked: { type: 'number', defaultValue: 1, readOnly: true },
} as const;

const createValue = () => ({
  margin: 20,
  size: 4,
  title: 'Sales',
  tags: ['b'],
  locked: 2,
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = createValue();
  const grid = await createGrid({
    descriptors,
    value,
    updateStrategy: 'mutate',
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const set = async (grid: WarPropertyGrid, path: string, value: unknown) => {
  await grid.setValue(path, value);
  await grid.updateComplete;
};

const getButton = (grid: WarPropertyGrid, path: string, part: string) =>
  getRow(grid, path).querySelector<HTMLButtonElement>(`[part="${part}"]`);

const listen = (grid: WarPropertyGrid, name: string) => {
  const told = vi.fn();
  grid.addEventListener(name, (event) => {
    told((event as CustomEvent<unknown>).detail);
  });
  return told;
};

describe('war-property-grid: reset to default', () => {
  it('PROP-A15-F05 without the option a changed row keeps its button', async () => {
    const { grid } = await open();
    await set(grid, 'title', 'New');
    expect(getButton(grid, 'title', 'reset')).not.toBeNull();
    expect(getButton(grid, 'size', 'reset')).toBeNull();
    expect(getButton(grid, 'margin', 'revert')).toBeNull();
  });

  it('PROP-A15-F05 only rows away from a default offer it', async () => {
    const { grid } = await open({ showResetButton: 'always' });
    await set(grid, 'title', 'New');
    expect(getButton(grid, 'margin', 'reset')!.getAttribute('aria-label')).toBe(
      'Reset Margin to default',
    );
    for (const path of ['size', 'title', 'locked'])
      expect(getButton(grid, path, 'reset')).toBeNull();
  });

  it('PROP-A15-F05 `hover` marks the button, `never` has none', async () => {
    const { grid } = await open({ showResetButton: 'hover' });
    expect(getButton(grid, 'margin', 'reset')!.className).toBe('on-hover');
    grid.showResetButton = 'never';
    await grid.updateComplete;
    expect(getButton(grid, 'margin', 'reset')).toBeNull();
  });

  it('PROP-A15-F05 puts a copy of the default back and tells', async () => {
    const { grid, value } = await open();
    const reset = listen(grid, 'war-property-reset');
    const changed = listen(grid, 'war-value-change');
    expect(await grid.resetToDefault('tags')).toBe(true);
    expect(value.tags).toEqual(['a']);
    expect(value.tags).not.toBe(descriptors.tags.defaultValue);
    expect(reset).toHaveBeenCalledWith({ keys: ['tags'] });
    expect(changed).toHaveBeenCalledOnce();
  });

  it('PROP-A15-F05 says no to read-only rows and rows without a default', async () => {
    const { grid, value } = await open();
    await set(grid, 'title', 'New');
    expect(await grid.resetToDefault('locked')).toBe(false);
    expect(await grid.resetToDefault('title')).toBe(false);
    expect(await grid.resetToDefault('nowhere')).toBe(false);
    expect(value).toMatchObject({ locked: 2, title: 'New' });
  });

  it('PROP-A15-F05 asks `beforeChange` as an edit does', async () => {
    const beforeChange = vi.fn(() => 'reject' as const);
    const { grid, value } = await open({ beforeChange });
    expect(await grid.resetToDefault('margin')).toBe(false);
    expect(beforeChange).toHaveBeenCalledOnce();
    expect(value.margin).toBe(20);
  });

  it('PROP-A15-F05 the shortcut resets the focused row', async () => {
    const { grid, value } = await open({ resetShortcut: 'Alt+R' });
    const row = getRow(grid, 'margin');
    row.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'r', altKey: true, bubbles: true }),
    );
    await grid.updateComplete;
    expect(value.margin).toBe(10);
  });

  it('PROP-A15-F05 the button keeps the focus on the row', async () => {
    const { grid, value } = await open({ showResetButton: 'always' });
    getButton(grid, 'margin', 'reset')!.click();
    await grid.updateComplete;
    await grid.updateComplete;
    expect(value.margin).toBe(10);
    expect(grid.shadowRoot!.activeElement).toBe(getRow(grid, 'margin'));
  });

  it('PROP-A15-F05 the row menu lists it', async () => {
    const { grid, value } = await open({ showResetButton: 'never' });
    getRow(grid, 'margin').dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await grid.updateComplete;
    const item = grid.shadowRoot!.querySelector<HTMLButtonElement>(
      '[part="reset-item"]',
    )!;
    expect(item.textContent.trim()).toBe('Reset Margin to default');
    item.click();
    await grid.updateComplete;
    expect(value.margin).toBe(10);
  });
});

describe('war-property-grid: revert to original', () => {
  it('PROP-A15-F06 offers it on dirty rows only', async () => {
    const { grid } = await open({ showRevertButton: true });
    expect(getButton(grid, 'margin', 'revert')).toBeNull();
    await set(grid, 'margin', 35);
    expect(
      getButton(grid, 'margin', 'revert')!.getAttribute('aria-label'),
    ).toBe('Revert Margin to original value');
  });

  it('PROP-A15-F06 puts the original back and tells', async () => {
    const { grid, value } = await open();
    const told = listen(grid, 'war-property-revert');
    await set(grid, 'margin', 35);
    expect(await grid.revertToOriginal('margin')).toBe(true);
    expect(value.margin).toBe(20);
    expect(grid.isPathDirty('margin')).toBe(false);
    expect(told).toHaveBeenCalledWith({
      path: 'margin',
      previousValue: 35,
      value: 20,
    });
  });

  it('PROP-A15-F06 says no to a clean or read-only property', async () => {
    const { grid } = await open();
    expect(await grid.revertToOriginal('margin')).toBe(false);
    expect(await grid.revertToOriginal('locked')).toBe(false);
  });

  it('PROP-A15-F06 takes a mark away', async () => {
    const { grid } = await open();
    grid.markDirty('title');
    expect(await grid.revertToOriginal('title')).toBe(true);
    expect(grid.isPathDirty('title')).toBe(false);
  });

  it('PROP-A15-F06 a refused revert keeps the mark', async () => {
    let isAllowed = true;
    const { grid } = await open({
      beforeChange: () =>
        isAllowed ? 'accept' : Promise.resolve('reject' as const),
    });
    grid.markDirty('title');
    await set(grid, 'title', 'X');
    isAllowed = false;
    expect(await grid.revertToOriginal('title')).toBe(false);
    isAllowed = true;
    await set(grid, 'title', 'Sales');
    expect(grid.isPathDirty('title')).toBe(true);
  });

  it('PROP-A15-F05 a refused reset keeps the mark, also in resetAll', async () => {
    let isAllowed = false;
    const { grid } = await open({
      beforeChange: () =>
        isAllowed ? 'accept' : Promise.resolve('reject' as const),
    });
    grid.markDirty('margin');
    expect(await grid.resetToDefault('margin')).toBe(false);
    await grid.resetAll();
    await new Promise((resolve) => setTimeout(resolve));
    expect(grid.isPathDirty('margin')).toBe(true);
    isAllowed = true;
    expect(await grid.resetToDefault('margin')).toBe(true);
    expect(grid.getDirtyPaths()).toEqual([['margin']]);
  });

  it('PROP-A15-F06 one button when both would do the same', async () => {
    const { grid } = await open({
      showRevertButton: true,
      showResetButton: 'always',
    });
    await set(grid, 'size', 9);
    expect(getButton(grid, 'size', 'reset')).not.toBeNull();
    expect(getButton(grid, 'size', 'revert')).toBeNull();
    await set(grid, 'margin', 35);
    expect(getButton(grid, 'margin', 'reset')).not.toBeNull();
    expect(getButton(grid, 'margin', 'revert')).not.toBeNull();
  });

  it('PROP-A15-F06 without a default the revert button stands alone', async () => {
    const { grid } = await open({ showRevertButton: true });
    await set(grid, 'title', 'New');
    expect(getButton(grid, 'title', 'revert')).not.toBeNull();
    expect(getButton(grid, 'title', 'reset')).toBeNull();
  });
});
