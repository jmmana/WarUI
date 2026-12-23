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
import type { ChangeRecord } from './property-grid-types.js';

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
    expect(getRow(grid, 'a b.c').querySelector('[role="rowheader"]')).not.toBeNull();
  });
});

describe('PROP-A01-F02 discovery', () => {
  const secret = Symbol('secret');
  const create = () => {
    const object = Object.create({ inherited: 1 }) as Record<PropertyKey, unknown>;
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
    expect(getLabels(grid)).toEqual(['B', 'A', 'Cache', 'Symbol(secret)', 'Inherited']);
    await tick();
    expect(document.body.textContent).toContain('5 properties');
  });

  it('filters with (key, descriptor, owner) and orders', async () => {
    const filter = vi.fn((key: string | symbol) => key !== 'b');
    const value = create();
    const grid = await createGrid({ value, discovery: { filter } });
    expect(getLabels(grid)).toEqual(['A']);
    expect(filter).toHaveBeenCalledWith('b', expect.objectContaining({ value: 1 }), value);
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
    expect(warn.mock.calls.join()).toContain('switched from uncontrolled to controlled');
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
    const grid = await createGrid({ value: { n: 1 }, bindingMode: 'oneWayToSource' });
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

describe('PROP-A01-F05 change record', () => {
  it('sends path, prev, next, source and root, before onValueChange', async () => {
    const order: string[] = [];
    const records: ChangeRecord[] = [];
    const grid = await createGrid({
      value: { list: [{ n: 1 }] },
      onPropertyChange: (record) => {
        order.push('property');
        records.push(record);
      },
    });
    grid.addEventListener('war-value-change', () => order.push('value'));
    await grid.setProperty('list[0].n', 2);
    expect(records[0]).toMatchObject({
      path: ['list', 0, 'n'],
      prev: 1,
      next: 2,
      source: 'api',
      root: { list: [{ n: 2 }] },
    });
    expect(order).toEqual(['property', 'value']);
  });

  it('counts NaN again as no change, and -0 from 0 as one', async () => {
    const onPropertyChange = vi.fn();
    const grid = await createGrid({ value: { a: Number.NaN, b: 0 }, onPropertyChange });
    await grid.setProperty('a', Number.NaN);
    expect(onPropertyChange).not.toHaveBeenCalled();
    await grid.setProperty('b', -0);
    expect(onPropertyChange).toHaveBeenCalledOnce();
  });

  it('keeps symbol keys in the path', async () => {
    const id = Symbol('id');
    const onPropertyChange = vi.fn();
    const grid = await createGrid({
      value: { [id]: 'a' },
      discovery: { includeSymbols: true },
      onPropertyChange,
    });
    const input = getRoot(grid).querySelector<HTMLInputElement>('[part="editor"]')!;
    await setEditorValue(grid, input, 'b');
    expect(onPropertyChange.mock.calls[0]![0].path).toEqual([id]);
    expect((grid.value as Record<symbol, string>)[id]).toBe('b');
  });
});

describe('PROP-A01-F06 deep paths', () => {
  const create = () => ({ style: { border: { width: 1 } }, 'a.b': 1 });

  it('reads and writes text and list paths in both syntaxes', async () => {
    const grid = await createGrid({ value: create() });
    expect(grid.getProperty('style.border.width')).toBe(1);
    expect(grid.getProperty(['style', 'border', 'width'])).toBe(1);
    expect(grid.getProperty("['a.b']")).toBe(1);
    grid.pathSyntax = 'jsonPointer';
    expect(grid.getProperty('/style/border/width')).toBe(1);
    grid.value = { 'a/b~c': 5 };
    await grid.updateComplete;
    expect(grid.getProperty('/a~1b~0c')).toBe(5);
  });

  it('throws for a missing parent unless createMissing', async () => {
    const grid = await createGrid({ value: create() });
    await expect(grid.setProperty('style.fill.color', 'red')).rejects.toThrow('createMissing');
    expect(await grid.setProperty('style.fill.color', 'red', { createMissing: true })).toBe(true);
    expect(grid.getProperty('style.fill.color')).toBe('red');
  });

  it('expands to a very deep path and stays open after focus', async () => {
    let value: object = { leaf: 1 };
    for (let i = 0; i < 55; i++) value = { n: value };
    const grid = await createGrid({ value });
    const path = [...Array<string>(55).fill('n'), 'leaf'];
    expect(await grid.expandToPath(path)).toBe(true);
    expect(getRow(grid, ...path)).toBeDefined();
    await grid.focusProperty(path);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, ...path));
  });
});

describe('PROP-A01-F08 update strategy', () => {
  const create = () => ({ a: { x: 1 }, b: { y: 1 } });

  it('copyOnWrite copies only the ancestors', async () => {
    const value = create();
    const grid = await createGrid({ value, updateStrategy: 'copyOnWrite' });
    await grid.setProperty('a.x', 2);
    const next = grid.value as ReturnType<typeof create>;
    expect(next).not.toBe(value);
    expect(next.a).not.toBe(value.a);
    expect(next.b).toBe(value.b);
  });

  it('mutate keeps every reference', async () => {
    const value = create();
    const { a } = value;
    const grid = await createGrid({ value, updateStrategy: 'mutate' });
    await grid.setProperty('a.x', 2);
    expect(grid.value).toBe(value);
    expect(a.x).toBe(2);
  });
});

describe('PROP-A01-F09 frozen state', () => {
  it('copies instead of throwing, warns once, and sends an updater', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const value = Object.freeze({ a: Object.freeze({ x: 1 }), b: 2 });
    const onValueChange = vi.fn();
    const grid = await createGrid({
      value,
      controlled: true,
      emitMode: 'updater',
      updateStrategy: 'mutate',
      onValueChange,
    });
    await grid.setProperty('a.x', 2);
    const updater = onValueChange.mock.calls[0]![0] as (p: typeof value) => typeof value;
    expect(updater(value)).toEqual({ a: { x: 2 }, b: 2 });
    expect(value.a.x).toBe(1);
    expect(grid.isFrozenAware).toBe(true);
    grid.controlled = false;
    grid.onValueChange = undefined;
    await grid.setProperty('b', 3);
    await grid.setProperty('a.x', 4);
    expect(warn.mock.calls.filter((c) => String(c).includes('frozen'))).toHaveLength(1);
    warn.mockRestore();
  });
});

describe('PROP-A01-F13 class instances', () => {
  class Entity {
    #health = 50;
    get health(): number {
      return this.#health;
    }
    set health(value: number) {
      this.#health = Math.min(100, Math.max(0, value));
    }
    get isAlive(): boolean {
      return this.#health > 0;
    }
    clone(): Entity {
      const copy = new Entity();
      copy.health = this.#health;
      return copy;
    }
  }

  it('writes through the setter of a clone and re-reads', async () => {
    const value = new Entity();
    const grid = await createGrid({ value, discovery: { includeAccessors: true } });
    expect(getLabels(grid)).toEqual(['Health', 'Is alive']);
    const cell = getRow(grid, 'isAlive').querySelector('[role="gridcell"]')!;
    expect(cell.getAttribute('aria-readonly')).toBe('true');
    expect(cell.getAttribute('aria-description')).toBe('computed');
    await setEditorValue(grid, getEditor(grid, 'health'), '150');
    expect(getEditor(grid, 'health').value).toBe('100');
    expect(value.health).toBe(50);
    expect((grid.value as Entity).health).toBe(100);
    expect(grid.value).toBeInstanceOf(Entity);
  });

  it('keeps the object when a setter throws', async () => {
    const value = {
      get a() {
        return 1;
      },
      set a(_: number) {
        throw new Error('no');
      },
    };
    const grid = await createGrid({ value, updateStrategy: 'mutate' });
    expect(await grid.setProperty('a', 2)).toBe(false);
  });
});
