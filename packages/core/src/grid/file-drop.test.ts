// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { attachFileDrop } from './file-drop.js';

interface P {
  id: number;
  name: string;
  age: number;
}
const columns = [
  { id: 'id', field: 'id' as const, header: 'Id' },
  { id: 'name', field: 'name' as const, header: 'Name' },
  { id: 'age', field: 'age' as const, header: 'Age' },
];
const make = (rows: P[] = []) =>
  createGrid<P>({
    rows,
    columns,
    batching: 'sync',
    getRowId: (r) => String(r.id),
  });
const csv = (text: string, name = 'people.csv') =>
  new File([text], name, { type: 'text/csv' });
const GOOD = 'Id,Name,Age\n1,Ada,36\n2,Bo,41\n';
const setup = (rows: P[] = [], options = {}) => {
  const target = document.createElement('div');
  document.body.append(target);
  const grid = make(rows);
  const handle = attachFileDrop(grid, target, options);
  return { target, grid, handle };
};
const drop = (target: HTMLElement, files: File[], items: unknown[] = []) => {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: { types: ['Files'], files, items },
  });
  target.dispatchEvent(event);
};
const settle = () => new Promise((r) => setTimeout(r, 20));
afterEach(() => {
  document.body.innerHTML = '';
});

describe('GRID-A20-F28', () => {
  it('AC1: accepted files are parsed, validated and loaded through the import pipeline', async () => {
    const { target, grid, handle } = setup();
    drop(target, [csv(GOOD)]);
    await settle();
    expect(grid.getRowCount()).toBe(2);
    expect(grid.getVisibleRows()[0]).toMatchObject({ name: 'Ada', age: '36' });
    expect(
      handle.element.querySelector('[role=status]')?.textContent,
    ).toContain('Loaded 2 rows');
  });

  it('AC1: validation failures reject the whole file', async () => {
    const { target, grid, handle } = setup([], {
      columns: [
        { id: 'id', field: 'id', header: 'Id' },
        { id: 'name', field: 'name', header: 'Name', required: true },
      ],
    });
    drop(target, [csv('Id,Name\n1,Ada\n2,\n')]);
    await settle();
    expect(grid.getRowCount()).toBe(0);
    expect(handle.element.querySelector('[role=alert]')?.textContent).toContain(
      '1 invalid rows',
    );
  });

  it('AC2: a wrong type shows a reason and leaves data unchanged', async () => {
    const { target, grid, handle } = setup([{ id: 9, name: 'Z', age: 1 }]);
    drop(target, [new File(['x'], 'pic.png', { type: 'image/png' })]);
    await settle();
    expect(grid.getRowCount()).toBe(1);
    expect(handle.element.querySelector('[role=alert]')?.textContent).toContain(
      'not an accepted file type',
    );
  });

  it('AC2: files over maxSize are rejected before reading', async () => {
    const { target, grid, handle } = setup([], { maxSize: 5 });
    const file = csv(GOOD);
    const read = vi.spyOn(file, 'arrayBuffer');
    drop(target, [file]);
    await settle();
    expect(read).not.toHaveBeenCalled();
    expect(grid.getRowCount()).toBe(0);
    expect(handle.element.querySelector('[role=alert]')?.textContent).toContain(
      'over the 5 B limit',
    );
  });

  it('AC3: preventDefault on the fileDrop event cancels the default load', async () => {
    const { target, grid } = setup();
    const seen: string[] = [];
    grid.on('fileDrop', (e) => {
      seen.push(e.file.name);
      e.preventDefault();
    });
    drop(target, [csv(GOOD)]);
    await settle();
    expect(seen).toEqual(['people.csv']);
    expect(grid.getRowCount()).toBe(0);
  });

  it('parseFile hook replaces parsing', async () => {
    const { target, grid } = setup([], {
      parseFile: () => Promise.resolve([{ id: 5, name: 'Hook', age: 1 }]),
    });
    drop(target, [new File(['whatever'], 'data.bin')]);
    await settle();
    expect(grid.getVisibleRows()).toEqual([{ id: 5, name: 'Hook', age: 1 }]);
  });

  it('edge: several files are rejected by default and the first is used with onMultiple first', async () => {
    const a = setup();
    drop(a.target, [csv(GOOD), csv(GOOD, 'b.csv')]);
    await settle();
    expect(a.grid.getRowCount()).toBe(0);
    expect(
      a.handle.element.querySelector('[role=alert]')?.textContent,
    ).toContain('Several files');
    const b = setup([], { onMultiple: 'first' });
    drop(b.target, [csv(GOOD), csv(GOOD, 'b.csv')]);
    await settle();
    expect(b.grid.getRowCount()).toBe(2);
  });

  it('edge: folders are rejected with a reason', async () => {
    const { target, grid, handle } = setup();
    drop(
      target,
      [new File([''], 'dir')],
      [{ webkitGetAsEntry: () => ({ isDirectory: true }) }],
    );
    await settle();
    expect(grid.getRowCount()).toBe(0);
    expect(handle.element.querySelector('[role=alert]')?.textContent).toContain(
      'Folders cannot be loaded',
    );
  });

  it('edge: replace mode replaces rows in one batch and append keeps them', async () => {
    const { handle, grid } = setup([{ id: 9, name: 'Z', age: 1 }], {
      mode: 'replace',
    });
    await handle.loadFile(csv(GOOD));
    expect(grid.getVisibleRows().map((r) => r.id)).toEqual(['1', '2']);
    const app = setup([{ id: 9, name: 'Z', age: 1 }]);
    await app.handle.loadFile(csv(GOOD));
    expect(app.grid.getRowCount()).toBe(3);
  });

  it('a11y: browse button is visible, labelled and wires a hidden file input with accept', () => {
    const { handle } = setup();
    const button = handle.element.querySelector('button');
    const input = handle.element.querySelector(
      'input[type=file]',
    ) as HTMLInputElement;
    expect(button?.textContent).toBe('Browse files');
    expect(input.hidden).toBe(true);
    expect(input.accept).toContain('.csv');
    const click = vi.spyOn(input, 'click');
    button?.click();
    expect(click).toHaveBeenCalled();
  });

  it('zone is shown when empty and hidden for a non-empty grid until dragging', () => {
    const { handle, target } = setup([{ id: 1, name: 'A', age: 1 }]);
    const zone = handle.element.firstElementChild as HTMLElement;
    expect(zone.style.display).toBe('none');
    const enter = new Event('dragenter', { bubbles: true, cancelable: true });
    Object.defineProperty(enter, 'dataTransfer', {
      value: { types: ['Files'] },
    });
    target.dispatchEvent(enter);
    expect(zone.style.display).toBe('flex');
  });

  it('messages option localizes labels', () => {
    const { handle } = setup([], {
      messages: { 'fileDrop.browse': 'Examinar' },
    });
    expect(handle.element.querySelector('button')?.textContent).toBe(
      'Examinar',
    );
  });
});
