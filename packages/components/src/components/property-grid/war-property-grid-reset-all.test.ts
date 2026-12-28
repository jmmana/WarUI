import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const descriptors = {
  margin: { type: 'number', defaultValue: 10 },
  size: { type: 'number', defaultValue: 4 },
  locked: { type: 'number', defaultValue: 1, readOnly: true },
} as const;

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = { margin: 20, size: 4, locked: 2, title: 'Sales' };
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

const listen = (grid: WarPropertyGrid, name: string) => {
  const told = vi.fn();
  grid.addEventListener(name, (event) => {
    told((event as CustomEvent<unknown>).detail);
  });
  return told;
};

const getShown = (grid: WarPropertyGrid) =>
  [...grid.shadowRoot!.querySelectorAll('[part~="row"][data-row]')].map((row) =>
    (JSON.parse(row.getAttribute('data-row')!) as string[]).join('.'),
  );

const show = async (grid: WarPropertyGrid, mode: 'off' | 'dirty' | 'any') => {
  await grid.setModifiedFilter(mode);
  await grid.updateComplete;
};

describe('war-property-grid: reset of the whole grid', () => {
  it('PROP-A15-F08 to the defaults: the rest stays and is told', async () => {
    const { grid, value } = await open();
    await set(grid, 'title', 'New');
    const told = listen(grid, 'war-grid-reset');
    expect(await grid.resetAll({ target: 'default' })).toBe(true);
    expect(value).toMatchObject({ margin: 10, title: 'New', locked: 2 });
    expect(told).toHaveBeenCalledWith({
      target: 'default',
      paths: ['margin'],
      skipped: ['locked'],
    });
  });

  it('PROP-A15-F08 to the originals', async () => {
    const { grid, value } = await open();
    await set(grid, 'title', 'New');
    await set(grid, 'margin', 30);
    expect(await grid.resetAll({ target: 'original' })).toBe(true);
    expect(value).toMatchObject({ margin: 20, title: 'Sales' });
    expect(grid.getDirtyPaths()).toEqual([]);
  });

  it('PROP-A15-F08 asks first, with the number that would change', async () => {
    const confirmReset = vi.fn(() => Promise.resolve(false));
    const { grid, value } = await open({ confirmReset });
    const changed = listen(grid, 'war-value-change');
    const told = listen(grid, 'war-grid-reset');
    expect(await grid.resetAll()).toBe(false);
    expect(confirmReset).toHaveBeenCalledWith({
      count: 1,
      paths: ['margin'],
      target: 'default',
    });
    expect(value.margin).toBe(20);
    expect(changed).not.toHaveBeenCalled();
    expect(told).not.toHaveBeenCalled();
  });

  it('PROP-A15-F08 does nothing when the data changed meanwhile', async () => {
    let answer!: (isAccepted: boolean) => void;
    const { grid } = await open();
    const done = grid.resetAll({
      confirm: () => new Promise<boolean>((resolve) => (answer = resolve)),
    });
    await vi.waitFor(() => expect(answer).toBeDefined());
    const next = { margin: 50, size: 4, locked: 1, title: 'B' };
    grid.value = next;
    await grid.updateComplete;
    answer(true);
    expect(await done).toBe(false);
    expect(next.margin).toBe(50);
  });

  it('PROP-A15-F08 the dialog of the library says how many', async () => {
    const { grid, value } = await open({ confirmReset: true });
    const done = grid.resetAll();
    const dialog = await vi.waitFor(() => {
      const found = document.querySelector('war-alert-dialog');
      expect(found?.open).toBe(true);
      return found!;
    });
    expect(dialog.heading).toBe('Reset 1 property?');
    expect(dialog.initialFocus).toBe('cancel');
    dialog.close('cancel');
    expect(await done).toBe(false);
    expect(value.margin).toBe(20);
  });

  it('PROP-A15-F08 the toolbar button is off with nothing to reset', async () => {
    const { grid } = await open({ toolbar: true, confirmReset: true });
    const button = () =>
      grid.shadowRoot!.querySelector<HTMLButtonElement>(
        '[aria-label="Reset all"]',
      );
    await vi.waitFor(() => expect(button()?.disabled).toBe(false));
    await grid.resetAll({ confirm: () => true });
    await grid.updateComplete;
    expect(button()!.disabled).toBe(true);
  });
});

describe('war-property-grid: only what changed', () => {
  it('PROP-A15-F09 shows the rows of the mode', async () => {
    const { grid } = await open();
    await set(grid, 'title', 'New');
    await show(grid, 'dirty');
    expect(getShown(grid)).toEqual(['title']);
    await show(grid, 'any');
    expect(getShown(grid)).toEqual(['margin', 'locked', 'title']);
    await show(grid, 'off');
    expect(getShown(grid)).toHaveLength(4);
  });

  it('PROP-A15-F09 keeps the parent of a changed property', async () => {
    const { grid } = await open({
      value: { box: { width: 1, height: 2 }, name: 'A' },
      descriptors: undefined,
    });
    await set(grid, 'box.width', 3);
    await show(grid, 'dirty');
    expect(getShown(grid)).toEqual(['box', 'box.width']);
  });

  it('PROP-A15-F09 keeps the row in use until the filter is set again', async () => {
    const { grid } = await open();
    await set(grid, 'title', 'New');
    await show(grid, 'dirty');
    getRow(grid, 'title').focus();
    await set(grid, 'title', 'Sales');
    expect(getShown(grid)).toEqual(['title']);
    await show(grid, 'dirty');
    expect(getShown(grid)).toEqual([]);
    const empty = grid.shadowRoot!.querySelector('[part="status"]')!;
    expect(empty.textContent).toContain('No property is changed');
  });

  it('PROP-A15-F09 goes with the search, and tells', async () => {
    const { grid } = await open({ toolbar: true, modifiedFilter: 'off' });
    const told = listen(grid, 'war-filter-change');
    await set(grid, 'title', 'New');
    await show(grid, 'any');
    grid.search = 'marg';
    await grid.updateComplete;
    expect(getShown(grid)).toEqual(['margin']);
    expect(told).toHaveBeenCalledWith({ modifiedFilter: 'any' });
    const toggle = grid.shadowRoot!.querySelector(
      '[aria-label="Show changed only"]',
    )!;
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
  });
});
