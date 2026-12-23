import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  emitKey,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';

setDevMode(true);

afterEach(() => {
  document.body.innerHTML = '';
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 80));

describe('PROP-A01-F01 plain object, uncontrolled', () => {
  it('keeps its own copy and never touches defaultValue', async () => {
    const given = { title: 'Dashboard', width: 640, note: undefined };
    const onValueChange = vi.fn();
    const grid = await createGrid({ defaultValue: given, onValueChange });
    expect(getLabels(grid)).toEqual(['Title', 'Width', 'Note']);
    expect(getEditor(grid, 'note').value).toBe('');
    await setEditorValue(grid, getEditor(grid, 'title'), 'Sales');
    expect(grid.getValue()).toEqual({ title: 'Sales', width: 640 });
    expect(given.title).toBe('Dashboard');
    expect(grid.value).toBeUndefined();
    expect(onValueChange).toHaveBeenCalledOnce();
    grid.defaultValue = { other: 1 };
    await grid.updateComplete;
    expect(getLabels(grid)[0]).toBe('Title');
  });

  it('shows the empty message, verbatim keys and a treegrid with a name', async () => {
    document.body.innerHTML = '';
    const grid = await createGrid(
      { defaultValue: {} },
      '<h2 id="n">Settings</h2><war-property-grid aria-labelledby="n"></war-property-grid>',
    );
    expect(getRoot(grid).textContent).toContain('No properties to show');
    grid.value = { 'a b.c': 1 };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['a b.c']);
    const table = getRoot(grid).querySelector('[role="treegrid"]')!;
    expect(table.getAttribute('aria-label')).toBe('Settings');
    expect(
      getRow(grid, 'a b.c').querySelector('[role="rowheader"]'),
    ).not.toBeNull();
  });
});

describe('PROP-A01-F02 discovery', () => {
  const secret = Symbol('secret');
  const create = () => {
    const object = Object.create({ inherited: 1 }) as Record<
      PropertyKey,
      unknown
    >;
    Object.assign(object, { b: 1, a: 2, [secret]: 'x' });
    Object.defineProperty(object, 'cache', { value: 3, enumerable: false });
    return object;
  };

  it('shows own enumerable string keys unless told otherwise', async () => {
    const grid = await createGrid({ value: create() });
    expect(getLabels(grid)).toEqual(['B', 'A']);
    grid.discovery = {
      includeInherited: true,
      includeNonEnumerable: true,
      includeSymbols: true,
    };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual([
      'B',
      'A',
      'Cache',
      'Symbol(secret)',
      'Inherited',
    ]);
    await tick();
    expect(document.body.textContent).toContain('5 properties');
  });

  it('filters with (key, descriptor, owner) and orders', async () => {
    const filter = vi.fn((key: string | symbol) => key !== 'b');
    const value = create();
    const grid = await createGrid({ value, discovery: { filter } });
    expect(getLabels(grid)).toEqual(['A']);
    expect(filter).toHaveBeenCalledWith(
      'b',
      expect.objectContaining({ value: 1 }),
      value,
    );
    grid.discovery = { order: 'alphabetical' };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['A', 'B']);
  });

  it('shows an error cell for a getter that throws', async () => {
    class Broken {
      get bad(): string {
        throw new Error('no');
      }
    }
    const grid = await createGrid({
      value: new Broken(),
      discovery: { includeAccessors: true },
    });
    expect(getRow(grid, 'bad').textContent).toContain('could not be read');
  });
});

describe('PROP-A01-F03 controlled mode', () => {
  it('proposes without applying, and announces the revert', async () => {
    const value = { x: 10 };
    const onValueChange = vi.fn();
    const grid = await createGrid({ value, onValueChange });
    await setEditorValue(grid, getEditor(grid, 'x'), '11');
    expect(onValueChange.mock.calls[0]![0]).toEqual({ x: 11 });
    expect(grid.value).toBe(value);
    await tick();
    expect(getEditor(grid, 'x').value).toBe('10');
    expect(document.body.textContent).toContain('X reverted to 10');
  });

  it('applies what the host accepts and keeps the history', async () => {
    const grid = await createGrid({
      value: { x: 1 },
      controlled: true,
    });
    grid.addEventListener('war-value-change', (event) => {
      grid.value = (event as CustomEvent<{ value: object }>).detail.value;
    });
    await setEditorValue(grid, getEditor(grid, 'x'), '2');
    expect(grid.getValue()).toEqual({ x: 2 });
    expect(await grid.undo()).toBe(true);
    expect(grid.getValue()).toEqual({ x: 1 });
  });

  it('shows the parent value when it mutates the same object', async () => {
    const value = { x: 1 };
    const grid = await createGrid({ value, controlled: true });
    value.x = 999;
    grid.value = value;
    await grid.updateComplete;
    expect(getEditor(grid, 'x').value).toBe('999');
  });

  it('warns for value with defaultValue and for a mode switch', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({ value: { a: 1 }, defaultValue: { a: 2 } });
    expect(warn.mock.calls.join()).toContain('both set');
    grid.controlled = true;
    await grid.updateComplete;
    expect(warn.mock.calls.join()).toContain(
      'switched from uncontrolled to controlled',
    );
    warn.mockRestore();
  });
});

describe('PROP-A01-F04 binding mode', () => {
  it('blocks oneWay rows, lets a property override, and announces', async () => {
    const grid = await createGrid({
      value: { count: 1, label: 'a' },
      bindingMode: 'oneWay',
      descriptors: { label: { bindingMode: 'twoWay' } },
    });
    const cell = getRow(grid, 'count').querySelector('[role="gridcell"]')!;
    expect(cell.getAttribute('aria-readonly')).toBe('true');
    expect(getEditor(grid, 'count').readOnly).toBe(true);
    expect(getEditor(grid, 'label').readOnly).toBe(false);
    await emitKey(grid, getRow(grid, 'count'), 'Enter');
    expect(getRoot(grid).activeElement).not.toBe(getEditor(grid, 'count'));
    await tick();
    expect(document.body.textContent).toContain('Read-only');
  });

  it('oneWayToSource stops reading the source and still emits', async () => {
    const onValueChange = vi.fn();
    const grid = await createGrid({
      value: { n: 1 },
      bindingMode: 'oneWayToSource',
    });
    grid.addEventListener('war-value-change', onValueChange);
    grid.value = { n: 2 };
    await grid.updateComplete;
    expect(getEditor(grid, 'n').value).toBe('1');
    await setEditorValue(grid, getEditor(grid, 'n'), '7');
    expect(grid.value).toEqual({ n: 7 });
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it('commits pending text when the mode changes', async () => {
    const grid = await createGrid({ value: { t: 'a' } });
    const input = getEditor(grid, 't');
    input.value = 'typed';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    grid.bindingMode = 'oneWay';
    await grid.updateComplete;
    expect(grid.value).toEqual({ t: 'typed' });
  });
});
