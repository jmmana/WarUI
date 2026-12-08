import { afterEach, describe, expect, it } from 'vitest';
import { createPeople, createPeopleGrid, mountGridDemo } from './index.js';

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('WarGrid demo helper', () => {
  afterEach(() => document.body.replaceChildren());

  it('generates the same 500 people every time', () => {
    const first = createPeople();
    expect(first).toHaveLength(500);
    expect(createPeople()).toEqual(first);
    expect(first[0]).toMatchObject({ id: 0 });
    expect(new Set(first.map((person) => person.id)).size).toBe(500);
  });

  it('renders a grid with header, windowed rows and the status bar', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const demo = mountGridDemo(target);
    await flush();
    // The grid is the published element, not a docs-only renderer.
    const grid = target.querySelector('war-grid > .wg-frame > [role=grid]');
    expect(grid?.getAttribute('aria-label')).toBe('People');
    expect(grid?.getAttribute('aria-rowcount')).toBe('501');
    expect(grid?.querySelectorAll('[role=columnheader]').length).toBe(11);
    const rows = grid?.querySelectorAll('[role=rowgroup] [role=row]') ?? [];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(60);
    expect(target.textContent).toContain('Data Length:500');
    demo.destroy();
    expect(target.querySelector('[role=grid]')).toBeNull();
  });

  it('sorts from the header and reflects aria-sort', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const demo = mountGridDemo(target);
    const header = [
      ...target.querySelectorAll<HTMLElement>('[role=columnheader]'),
    ].find((cell) => cell.textContent?.startsWith('Age'));
    header?.click();
    await flush();
    const after = [
      ...target.querySelectorAll<HTMLElement>('[role=columnheader]'),
    ].find((cell) => cell.textContent?.startsWith('Age'));
    expect(after?.getAttribute('aria-sort')).toBe('ascending');
    expect(demo.grid.getSortModel()).toEqual([
      { columnId: 'age', direction: 'asc' },
    ]);
  });

  it('selects rows with click and edits a cell with Enter', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const edits: string[] = [];
    const demo = mountGridDemo(target, {
      onEdit: (edit) => edits.push(`${edit.rowId}:${String(edit.newValue)}`),
    });
    const nameCell = () =>
      target.querySelector<HTMLElement>(
        '[role=rowgroup] [role=row][aria-rowindex="3"] [aria-colindex="2"]',
      );
    nameCell()?.click();
    await flush();
    expect(demo.grid.getState().selection.rowIds).toEqual(['1']);
    expect(
      target
        .querySelector('[aria-rowindex="3"]')
        ?.getAttribute('aria-selected'),
    ).toBe('true');
    nameCell()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    const editor = target.querySelector<HTMLInputElement>('input.wg-editor');
    expect(editor).not.toBeNull();
    if (!editor) return;
    editor.value = 'Grace Hopper';
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    editor.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await flush();
    expect(edits).toEqual(['1:Grace Hopper']);
    expect(demo.grid.getRowNode('1')?.data.name).toBe('Grace Hopper');
    expect(target.querySelector('output')?.textContent).toContain(
      'Grace Hopper',
    );
  });

  it('rejects a non-number in a number column and keeps the editor open', () => {
    const target = document.createElement('div');
    document.body.append(target);
    const rejected: string[] = [];
    mountGridDemo(target, {
      onEditRejected: (info) => rejected.push(info.text),
    });
    const ageCell = target.querySelector<HTMLElement>(
      '[role=rowgroup] [aria-rowindex="2"] [aria-colindex="3"]',
    );
    ageCell?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F2', bubbles: true }),
    );
    const editor = target.querySelector<HTMLInputElement>('input.wg-editor');
    if (!editor) throw new Error('editor did not open');
    editor.value = 'old';
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    editor.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(rejected).toEqual(['old']);
    expect(target.querySelector('input.wg-editor')).not.toBeNull();
    expect(
      editor.closest('[role=gridcell]')?.getAttribute('aria-invalid'),
    ).toBe('true');
  });

  it('moves the single tab stop with the arrow keys', () => {
    const target = document.createElement('div');
    document.body.append(target);
    mountGridDemo(target);
    const stops = () => target.querySelectorAll('[role=grid] [tabindex="0"]');
    expect(stops()).toHaveLength(1);
    const first = stops()[0] as HTMLElement;
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(stops()).toHaveLength(1);
    expect(stops()[0]?.getAttribute('aria-colindex')).toBe('2');
  });

  it('shows a message when the grid is disposed', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const grid = createPeopleGrid(20);
    mountGridDemo(target, { grid });
    grid.dispose();
    await flush();
    expect(target.querySelector('.wg-overlay')?.textContent).toBe(
      'This grid instance was disposed.',
    );
  });
  it('keeps focus on the header after a keyboard sort and reports the active cell', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const seen: string[] = [];
    mountGridDemo(target, {
      onActiveCellChange: (cell) =>
        seen.push(`${cell?.rowIndex}:${cell?.columnId}`),
    });
    const header = () =>
      [...target.querySelectorAll<HTMLElement>('[role=columnheader]')].find(
        (cell) => cell.textContent?.startsWith('Name'),
      );
    header()?.focus();
    header()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await flush();
    expect(header()?.getAttribute('aria-sort')).toBe('ascending');
    expect(target.contains(document.activeElement)).toBe(true);
    expect(seen).toContain('-1:name');
  });

  it('puts list items of the event log inside a plain list', () => {
    const target = document.createElement('div');
    document.body.append(target);
    const demo = mountGridDemo(target);
    const log = demo.log('Grid event log');
    log.add('sortChanged');
    const region = target.querySelector('[role=log]');
    expect(region?.getAttribute('aria-label')).toBe('Grid event log');
    expect(region?.querySelector('ol > li')?.textContent).toBe('sortChanged');
    expect(log.size).toBe(1);
  });

  it('lets a renderCell hook fill cells and falls back on false', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const demo = mountGridDemo(target, {
      renderCell: (cell, _row, columnId, value) => {
        if (columnId !== 'name') return false;
        const strong = document.createElement('strong');
        strong.textContent = String(value);
        cell.append(strong);
      },
    });
    await flush();
    expect(target.querySelector('[role=gridcell] strong')).not.toBeNull();
    const ages = [...target.querySelectorAll('[role=gridcell]')].filter(
      (cell) => cell.querySelector('strong') === null,
    );
    expect(ages.length).toBeGreaterThan(0);
    expect(ages[0]?.textContent).not.toBe('');
    demo.destroy();
  });

  it('pins columns with sticky offsets and runs the header hook', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const demo = mountGridDemo(target, {
      pinned: () => ({ id: 'left', name: 'left', email: 'right' }),
      decorateHeader: (cell, columnId) => {
        if (columnId === 'id') cell.setAttribute('data-hooked', 'yes');
      },
    });
    await flush();
    const heads = [
      ...target.querySelectorAll<HTMLElement>('[role=columnheader]'),
    ];
    expect(heads[0]?.getAttribute('data-hooked')).toBe('yes');
    expect(heads[0]?.classList.contains('pinned-left')).toBe(true);
    expect(heads[0]?.style.insetInlineStart).toBe('0px');
    expect(heads[1]?.style.insetInlineStart).toBe(`${72}px`);
    expect(
      heads.find((h) => h.classList.contains('pinned-right'))?.style
        .insetInlineEnd,
    ).toBe('0px');
    expect(heads[2]?.classList.contains('pinned')).toBe(false);
    const cell = target.querySelector<HTMLElement>('[role=gridcell]');
    expect(cell?.classList.contains('pinned-left')).toBe(true);
    demo.destroy();
  });

  it('keeps typing focus in a header control across redraws', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    const filter = document.createElement('input');
    filter.type = 'search';
    const demo = mountGridDemo(target, {
      headerExtras: (columnId) => (columnId === 'name' ? filter : undefined),
    });
    await flush();
    const head = target.querySelector('[role=columnheader].has-extras');
    expect(head?.contains(filter)).toBe(true);
    filter.focus();
    filter.value = 'ada';
    filter.setSelectionRange(1, 2);
    demo.refresh();
    await flush();
    expect(document.activeElement).toBe(filter);
    expect(filter.value).toBe('ada');
    // Clicking the control must not sort the column.
    const column = demo.grid.getSortModel();
    filter.click();
    expect(demo.grid.getSortModel()).toEqual(column);
    demo.destroy();
  });
});
