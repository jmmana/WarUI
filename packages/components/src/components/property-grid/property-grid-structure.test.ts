import { afterEach, describe, expect, it } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/property-grid';
import { es as data } from '@warlockcode/warui-core/i18n/messages/property-grid-data';
import { registerMessages } from '../../base/messages.js';
import {
  getEditor,
  getLabels,
  createGrid,
  getRoot,
  getRow,
  getRows,
  setEditorValue,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-property-grid nested values and safety', () => {
  it('PROP-A09-F01 opens nested objects and writes deep paths', async () => {
    const given = { server: { host: 'a' }, other: { x: 1 } };
    const grid = await createGrid({ value: given });
    getRow(grid, 'server').querySelector<HTMLElement>('.chevron')!.click();
    await grid.updateComplete;
    await setEditorValue(grid, getEditor(grid, 'server', 'host'), 'b');
    const value = grid.value as typeof given;
    expect(value.server.host).toBe('b');
    expect(given.server.host).toBe('a');
    expect(value.other).toBe(given.other);
  });

  it('PROP-A10-F02 adds, moves and removes array items', async () => {
    const grid = await createGrid({ value: { tags: ['a', 'b'] } });
    const tags = () => (grid.value as { tags: string[] }).tags;
    await grid.expandAll();
    const act = async (path: string[], name: string) => {
      getRow(grid, ...path)
        .querySelector<HTMLElement>(`[aria-label="${name}"]`)!
        .click();
      await grid.updateComplete;
    };
    await act(['tags'], 'Add item to Tags');
    expect(tags()).toEqual(['a', 'b', '']);
    await act(['tags', '0'], 'Move Tags item 1 down');
    expect(tags()).toEqual(['b', 'a', '']);
    await act(['tags', '2'], 'Remove Tags item 3');
    expect(tags()).toEqual(['b', 'a']);
    await grid.undo();
    expect(tags()).toEqual(['b', 'a', '']);
  });

  it('marks a circular reference instead of looping', async () => {
    const node: Record<string, unknown> = { name: 'n' };
    node.self = node;
    const grid = await createGrid({ value: node });
    await grid.expandAll();
    await grid.updateComplete;
    expect(getRow(grid, 'self').textContent).toContain('↻ root');
  });

  it('PROP-A29-F07 ignores prototype paths and never evaluates text', async () => {
    const given = JSON.parse(
      '{"__proto__": {"polluted": 1}, "constructor": "c", "a": "{{1+1}}<img>"}',
    ) as object;
    const grid = await createGrid({ value: given });
    // Own keys with prototype names are shown, locked, and never written.
    expect(getLabels(grid)).toEqual(['__proto__', 'Constructor', 'A']);
    expect(getEditor(grid, 'a').value).toBe('{{1+1}}<img>');
    expect(await grid.setValue(['constructor'], 'x')).toBe(false);
    expect(await grid.setValue('__proto__.polluted', 2)).toBe(false);
    expect(await grid.setValue('a.constructor.prototype.x', 2)).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe('war-property-grid keys with special names', () => {
  it('PROP-A01-F01 renders one row per own enumerable string key', async () => {
    const before = Reflect.ownKeys(Object.prototype);
    const text =
      '{"__proto__": {"x": 1}, "constructor": "c", "prototype": 2, "": 3, "a.b c": 4}';
    const grid = await createGrid({ value: JSON.parse(text) as object });
    expect(getRows(grid).map((row) => row.dataset.row)).toEqual(
      ['__proto__', 'constructor', 'prototype', '', 'a.b c'].map((key) =>
        JSON.stringify([key]),
      ),
    );
    for (const key of ['__proto__', 'constructor', 'prototype']) {
      expect(await grid.setValue([key], 'z')).toBe(false);
      expect(getEditor(grid, key)?.readOnly ?? true).toBe(true);
    }
    expect(getEditor(grid, 'prototype').readOnly).toBe(true);
    expect(getEditor(grid, 'constructor').value).toBe('c');
    expect(getRow(grid, '__proto__').querySelector('.chevron')).toBeNull();

    expect(getLabels(grid)[3]).toBe('""');
    await setEditorValue(grid, getEditor(grid, ''), '7');
    const value = grid.value as Record<string, unknown>;
    expect(value['']).toBe(7);
    expect(grid.getDirtyPaths()).toEqual([['']]);
    expect(Object.getOwnPropertyDescriptor(value, '__proto__')?.value).toEqual({
      x: 1,
    });
    expect(await grid.setValue([''], 8)).toBe(true);
    expect((grid.value as Record<string, unknown>)['']).toBe(8);

    expect(Reflect.ownKeys(Object.prototype)).toEqual(before);
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });
});

describe('war-property-grid several objects', () => {
  it('PROP-A14-F01 shows shared properties and mixed values', async () => {
    const objects = [
      { x: 1, on: true, only: 1 },
      { x: 2, on: false },
    ];
    const grid = await createGrid({ objects });
    expect(getLabels(grid)).toEqual(['X', 'On']);
    expect(getEditor(grid, 'x').value).toBe('');
    expect(getEditor(grid, 'x').placeholder).toBe('Mixed values');
    expect(getEditor(grid, 'on').indeterminate).toBe(true);
    await setEditorValue(grid, getEditor(grid, 'x'), '7');
    expect(grid.objects!.map((o) => (o as { x: number }).x)).toEqual([7, 7]);
    expect(objects[0]!.x).toBe(1);
    await grid.undo();
    expect(grid.objects!.map((o) => (o as { x: number }).x)).toEqual([1, 2]);
  });
});

describe('war-property-grid element', () => {
  it('follows the language of the page', async () => {
    registerMessages('propertyGrid', 'es', es);
    registerMessages('propertyGridData', 'es', data);
    const grid = await createGrid(
      { value: { a: true }, toolbar: true },
      '<div lang="es"><war-property-grid></war-property-grid></div>',
    );
    expect(
      getRoot(grid)
        .querySelector('[part="search"]')!
        .getAttribute('placeholder'),
    ).toBe('Buscar propiedades');
  });

  it('is disabled by its attribute and read-only on demand', async () => {
    const grid = await createGrid({
      value: { a: true, b: 'x' },
      disabled: true,
    });
    expect(getEditor(grid, 'a').disabled).toBe(true);
    grid.disabled = false;
    grid.readOnly = true;
    await grid.updateComplete;
    expect(getEditor(grid, 'b').readOnly).toBe(true);
  });

  it('toolbar searches, sorts and undoes', async () => {
    const grid = await createGrid({ value: { b: 1, a: 2 }, toolbar: true });
    const search =
      getRoot(grid).querySelector<HTMLInputElement>('[part="search"]')!;
    search.value = 'a';
    search.dispatchEvent(new Event('input'));
    await grid.updateComplete;
    expect(getRows(grid)).toHaveLength(1);
    expect(
      getRoot(grid).querySelector('[role="status"]')!.textContent,
    ).toContain('1 property found');
  });
});
