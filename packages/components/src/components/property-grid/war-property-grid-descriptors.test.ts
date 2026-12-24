import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  getRows,
  setEditorValue,
} from './property-grid-test-utils.js';
import { setDevMode } from '../../base/dev-warn.js';

setDevMode(true);

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const getHeadings = (grid: Parameters<typeof getRoot>[0]) =>
  [...getRoot(grid).querySelectorAll('[part="category"] .heading')].map(
    (node) => node.textContent.trim(),
  );

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

describe('war-property-grid descriptor list', () => {
  it('PROP-A02-F01 takes a list, falls back to the key and reports values', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({
      descriptors: [
        { key: 'width', type: 'number' },
        { key: 'text', label: 'Caption', type: 'string' },
        { key: 'missing', type: 'string' },
        { key: 'style.color', type: 'string' },
        { key: 'mode', type: 'mystery' },
        { key: 'text', label: 'Last wins', type: 'string' },
      ],
      selectedObject: {
        text: 'OK',
        width: 80,
        other: 1,
        mode: 'x',
        style: { color: 'south' },
      },
    });
    expect(getLabels(grid)).toEqual([
      'width',
      'Last wins',
      'missing',
      'style.color',
      'mode',
    ]);
    expect(getRow(grid, 'mode').querySelector('[part="editor"]')).toBeNull();
    const editor = getEditor(grid, 'style', 'color');
    const id = editor.getAttribute('aria-labelledby')!;
    expect(getRoot(grid).getElementById(id)!.textContent.trim()).toBe(
      'style.color',
    );
    const changes = listen(grid, 'war-value-change');
    await setEditorValue(grid, editor, 'north');
    await setEditorValue(grid, getEditor(grid, 'missing'), 'new');
    expect(changes).toMatchObject([
      { key: 'style.color', oldValue: 'south', newValue: 'north' },
      { key: 'missing', oldValue: undefined, newValue: 'new' },
    ]);
    expect(grid.selectedObject).toMatchObject({ missing: 'new' });
    expect(warn.mock.calls.join()).toContain('Two descriptors name "text"');
    expect(warn.mock.calls.join()).toContain('mystery');
  });

  it('PROP-A02-F01 shows no rows for a null object', async () => {
    const grid = await createGrid({
      descriptors: [{ key: 'a' }],
      selectedObject: null as unknown as undefined,
    });
    expect(getRows(grid)).toHaveLength(0);
  });

  it('PROP-A02-F02 picks the named editor and says which won', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = document.createElement('war-property-grid');
    const resolved = listen(grid, 'war-editor-resolved');
    const custom = vi.fn(() => 'mine');
    const onDiagnostic = vi.fn();
    Object.assign(grid, {
      onDiagnostic,
      descriptors: {
        opacity: { editor: 'slider', min: 0, max: 1, step: 0.1 },
        font: { editor: 'combo', editorOptions: { suggestions: ['Serif'] } },
        padding: { editor: 'text' },
        made: { type: 'date', editor: 'checkbox' },
        later: { editor: 'stars', editorOptions: 5 },
      },
      value: {
        opacity: 0.5,
        font: 'Mono',
        padding: 4,
        made: '2026-01-02',
        later: 3,
      },
    });
    document.body.append(grid);
    await grid.updateComplete;
    await vi.waitFor(() =>
      expect(getEditor(grid, 'opacity')?.type).toBe('range'),
    );
    const slider = getEditor(grid, 'opacity');
    expect(slider.getAttribute('aria-valuemax')).toBe('1');
    expect(slider.getAttribute('aria-valuenow')).toBe('0.5');
    expect(getRow(grid, 'font').querySelector('option')!.value).toBe('Serif');
    expect(getEditor(grid, 'made').type).toBe('date');
    await setEditorValue(grid, getEditor(grid, 'padding'), '12');
    expect(grid.value).toMatchObject({ padding: 12 });
    grid.registerEditor('stars', custom);
    await grid.updateComplete;
    expect(getRow(grid, 'later').textContent).toContain('mine');
    expect(custom).toHaveBeenLastCalledWith(
      expect.objectContaining({ editorOptions: 5 }),
    );
    await settle();
    expect(resolved).toContainEqual({
      key: 'opacity',
      editorName: 'slider',
      source: 'explicit',
    });
    expect(resolved).toContainEqual({
      key: 'made',
      editorName: 'date',
      source: 'type',
    });
    expect(
      onDiagnostic.mock.calls.map(([d]) => (d as { code: string }).code),
    ).toEqual(['incompatible-editor', 'unknown-editor']);
    expect(warn).toHaveBeenCalled();
  });

  it('PROP-A02-F03 groups, names the rest and keeps what was closed', async () => {
    const descriptors = [
      { key: 'a', category: 'Data' },
      { key: 'b', category: '' },
      { key: 'c', category: 'data' },
      { key: 'd', category: 'Gone', visible: false },
    ];
    const grid = await createGrid({
      descriptors,
      value: { a: 1, b: 2, c: 3, d: 4 },
    });
    expect(getHeadings(grid)).toEqual(['data', 'Data', 'Misc']);
    const closed = listen(grid, 'war-category-collapsed');
    await grid.collapseCategory('Data');
    await grid.updateComplete;
    expect(closed).toEqual([{ category: 'Data' }]);
    grid.descriptors = descriptors.map((d) => ({ ...d }));
    await grid.updateComplete;
    expect(getLabels(grid)).not.toContain('a');
    await grid.expandCategory('Data');
    await grid.updateComplete;
    expect(getLabels(grid)).toContain('a');
    grid.defaultCategory = 'Rest';
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['data', 'Data', 'Rest']);
    grid.groupByCategory = false;
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual([]);
    expect(getLabels(grid)).toEqual(['a', 'b', 'c']);
  });

  it('PROP-A02-F04 orders rows and categories', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const value = { zed: 1, mid: 2, ant: 3, last: 4, other: 5 };
    const grid = await createGrid({
      descriptors: [
        { key: 'zed', category: 'B' },
        { key: 'mid', category: 'B', order: -1.5 },
        { key: 'ant', category: 'B', order: Number.NaN },
        { key: 'last', category: 'C' },
        { key: 'other', category: 'A' },
      ],
      categoryOrder: { C: 1 },
      value,
    });
    expect(getHeadings(grid)).toEqual(['C', 'A', 'B']);
    const order = () => getLabels(grid).filter((l) => l.length > 1);
    expect(order()).toEqual(['last', 'other', 'mid', 'zed', 'ant']);
    const modes = listen(grid, 'war-sort-mode-change');
    getRow(grid, 'zed').focus();
    grid.sortMode = 'alphabetical';
    await grid.updateComplete;
    await settle();
    expect(order()).toEqual(['last', 'other', 'ant', 'mid', 'zed']);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, 'zed'));
    grid.sortMode = 'declaration';
    await grid.updateComplete;
    await settle();
    expect(order()).toEqual(['last', 'other', 'zed', 'mid', 'ant']);
    expect(modes).toMatchObject([
      { sortMode: 'alphabetical' },
      { sortMode: 'declaration' },
    ]);
    expect(grid.value).toBe(value);
  });
});
