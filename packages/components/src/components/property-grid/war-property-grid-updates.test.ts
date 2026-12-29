import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  emitKey,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  getRows,
} from './property-grid-test-utils.js';
import { validateDescriptors } from './validate-descriptors.js';
import './locales/es.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

const broken = () => ({
  a: { editor: 'sldier' },
  b: { constraints: { min: 5, max: 1 } },
  c: { defaultValue: 2, min: 5 },
  d: { pattern: '(' },
  e: { type: 'wat' },
});

describe('war-property-grid diagnostics', () => {
  it('PROP-A02-F21 finds mistakes without a grid', () => {
    const found = validateDescriptors(broken());
    expect(found.map((d) => `${d.code} ${d.path} ${d.severity}`)).toEqual([
      'WPG-D001 a error',
      'WPG-D002 b error',
      'WPG-D003 c warning',
      'WPG-D005 d error',
      'WPG-D011 e warning',
    ]);
    expect(found.every((d) => d.message && d.hint && d.source)).toBe(true);
    expect(validateDescriptors([{ key: 'x' }, { key: 'x' }])).toMatchObject([
      { code: 'WPG-D004', path: 'x' },
    ]);
    expect(validateDescriptors(broken(), { locale: 'es' })[0]!.message).toMatch(
      /Editor desconocido/,
    );
  });

  it('PROP-A02-F21 tells them once, shows the same list and can throw', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const events: unknown[] = [];
    document.addEventListener('war-descriptor-diagnostics', (e) =>
      events.push((e as CustomEvent).detail),
    );
    const grid = await createGrid({
      showDiagnosticsOverlay: true,
      descriptors: broken(),
      value: { a: 1, b: 2, c: 7, d: 'x', e: 1 },
    });
    grid.requestUpdate();
    await grid.updateComplete;
    expect(events).toHaveLength(1);
    const items = () => [
      ...getRoot(grid).querySelectorAll<HTMLElement>('[part="diagnostics"] li'),
    ];
    expect(items()).toHaveLength(5);
    expect(items()[0]!.textContent).toContain('WPG-D001');
    items()[0]!.focus();
    await emitKey(grid, items()[0]!, 'ArrowDown');
    expect(getRoot(grid).activeElement).toBe(items()[1]);
    await emitKey(grid, items()[1]!, 'Escape');
    expect(getRoot(grid).querySelector('[part="diagnostics"]')).toBeNull();
    grid.strictDescriptors = true;
    await grid.updateComplete;
    expect(getRows(grid)).toHaveLength(0);
    expect(
      getRoot(grid).querySelector('[role="alert"]')!.textContent,
    ).toContain('WPG-D001');
  });
});

describe('war-property-grid runtime updates', () => {
  it('PROP-A02-F22 patches, adds and removes in one pass', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const grid = await createGrid({
      descriptors: [
        { key: 'width', type: 'number', label: 'Width', max: 100 },
        { key: 'notes', label: 'Notes' },
        { key: 'kept', label: 'Kept' },
      ],
      value: { width: 150, notes: 'n', kept: 'k', plugin: 'p' },
    });
    const error = () => getRow(grid, 'width').querySelector('[part="error"]');
    expect(error()).not.toBeNull();
    await grid.patchDescriptor('width', { constraints: { max: 200 } });
    expect(error()).toBeNull();
    await grid.patchDescriptor('width', { label: null });
    expect(getLabels(grid)[0]).toBe('width');
    const resolved = listen(grid, 'war-descriptors-resolved');
    getRow(grid, 'notes').focus();
    await grid.beginUpdate();
    await grid.addDescriptor('plugin', { label: 'Plugin' });
    await grid.removeDescriptor('notes');
    expect(getLabels(grid)).toContain('Notes');
    await grid.endUpdate();
    expect(getLabels(grid)).toEqual(['width', 'Kept', 'Plugin']);
    expect(resolved).toHaveLength(1);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, 'kept'));
    const found = listen(grid, 'war-descriptor-diagnostics');
    await grid.patchDescriptor('nope', { label: 'x' });
    await grid.removeDescriptor('nope');
    await grid.endUpdate();
    await Promise.resolve();
    expect(found[0]).toMatchObject({
      diagnostics: [{ code: 'WPG-D006', path: 'nope' }],
    });
    await grid.setDescriptors({ kept: { label: 'Only' } });
    expect(getLabels(grid)).toContain('Only');
  });
});

describe('war-property-grid rapid updates', () => {
  it('PROP-A02-F22 joins the changes of one tick into one event', async () => {
    const grid = await createGrid({
      descriptors: { width: { type: 'number' } },
      value: { width: 1, height: 2 },
    });
    const resolved = listen(grid, 'war-descriptors-resolved');
    await Promise.all([
      grid.patchDescriptor('width', { label: 'W' }),
      grid.patchDescriptor('height', { label: 'H' }),
      grid.patchDescriptor('width', { constraints: { max: 5 } }),
    ]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(getLabels(grid)).toEqual(['W', 'H']);
    expect(resolved).toHaveLength(1);
  });
});

describe('war-property-grid translated text', () => {
  const words: Record<string, Record<string, string>> = {
    en: { name: 'Zeta', age: 'Alpha', group: 'Person', one: 'One' },
    de: { name: 'Anton', age: 'Zahl', group: 'Mensch', one: 'Eins' },
    ar: { name: 'اسم' },
  };

  it('PROP-A02-F23 translates, re-sorts and turns with the locale', async () => {
    const grid = await createGrid({
      locale: 'en',
      sortMode: 'alphabetical',
      translateText: (key, _, context) =>
        words[(context as { locale: string }).locale]?.[key],
      descriptors: {
        fullName: { labelKey: 'name', label: 'Name', categoryKey: 'group' },
        age: {
          labelKey: 'age',
          categoryKey: 'group',
          constraints: { max: 9, messageKey: 'tooOld' },
        },
        pick: {
          labelKey: 'missing',
          categoryKey: 'group',
          options: [{ value: 1, label: 'Uno', labelKey: 'one' }],
        },
      },
      value: { fullName: 'a', age: 12, pick: 1 },
    });
    const heading = () =>
      getRoot(grid).querySelector('.heading')!.textContent.trim();
    expect(getLabels(grid)).toEqual(['Person', 'Alpha', 'Pick', 'Zeta']);
    expect(
      getRoot(grid).querySelector('[role="treegrid"]')!.getAttribute('lang'),
    ).toBe('en');
    const changes = listen(grid, 'war-locale-change');
    grid.locale = 'de';
    await grid.updateComplete;
    await Promise.resolve();
    expect(changes).toEqual([
      { locale: 'de', oldLocale: 'en', newLocale: 'de' },
    ]);
    expect(heading()).toBe('Mensch');
    expect(getLabels(grid)).toEqual(['Mensch', 'Anton', 'Pick', 'Zahl']);
    expect(getEditor(grid, 'pick').textContent).toContain('Eins');
    grid.locale = 'ar';
    grid.showMissingKeys = true;
    await grid.updateComplete;
    expect(grid.getAttribute('dir')).toBe('rtl');
    expect(getLabels(grid)).toContain('اسم');
    expect(getLabels(grid)).toContain('Pick ⟨missing⟩');
    grid.locale = undefined;
    await grid.updateComplete;
    expect(grid.hasAttribute('dir')).toBe(false);
  });
});
