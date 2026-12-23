import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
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
    const onPropertyChange = vi.fn<(record: ChangeRecord) => void>();
    const grid = await createGrid({
      value: { a: Number.NaN, b: 0 },
      onPropertyChange,
    });
    await grid.setProperty('a', Number.NaN);
    expect(onPropertyChange).not.toHaveBeenCalled();
    await grid.setProperty('b', -0);
    expect(onPropertyChange).toHaveBeenCalledOnce();
  });

  it('keeps symbol keys in the path', async () => {
    const id = Symbol('id');
    const onPropertyChange = vi.fn<(record: ChangeRecord) => void>();
    const grid = await createGrid({
      value: { [id]: 'a' },
      discovery: { includeSymbols: true },
      onPropertyChange,
    });
    const input =
      getRoot(grid).querySelector<HTMLInputElement>('[part="editor"]')!;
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
    await expect(grid.setProperty('style.fill.color', 'accent')).rejects.toThrow(
      'createMissing',
    );
    expect(
      await grid.setProperty('style.fill.color', 'accent', {
        createMissing: true,
      }),
    ).toBe(true);
    expect(grid.getProperty('style.fill.color')).toBe('accent');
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
    const updater = onValueChange.mock.calls[0]![0] as (
      p: typeof value,
    ) => typeof value;
    expect(updater(value)).toEqual({ a: { x: 2 }, b: 2 });
    expect(value.a.x).toBe(1);
    expect(grid.isFrozenAware).toBe(true);
    grid.controlled = false;
    grid.onValueChange = undefined;
    await grid.setProperty('b', 3);
    await grid.setProperty('a.x', 4);
    expect(
      warn.mock.calls.filter((c) => String(c).includes('frozen')),
    ).toHaveLength(1);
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
    const grid = await createGrid({
      value,
      discovery: { includeAccessors: true },
    });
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
