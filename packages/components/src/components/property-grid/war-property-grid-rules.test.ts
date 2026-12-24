import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import { setDevMode } from '../../base/dev-warn.js';

setDevMode(true);

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

const getError = (grid: Parameters<typeof getRoot>[0], key: string) =>
  getRow(grid, key).querySelector('[part="error"]')?.textContent?.trim();

describe('war-property-grid defaults', () => {
  it('PROP-A02-F06 marks what differs and resets it as one event', async () => {
    const grid = await createGrid({
      showModifiedIndicator: true,
      descriptors: {
        width: { defaultValue: 10 },
        colors: { defaultValue: () => ['north'] },
        upper: {
          defaultValue: 'a',
          isDefault: (v, d) => String(v).toLowerCase() === d,
        },
        ratio: { defaultValue: Number.NaN, type: 'number' },
        locked: { defaultValue: 1, readOnly: true },
        plain: {},
      },
      value: {
        width: 20,
        colors: ['north'],
        upper: 'A',
        ratio: Number.NaN,
        locked: 2,
        plain: 'x',
      },
    });
    const marked = () =>
      getLabels(grid).filter((_, i) =>
        [...getRoot(grid).querySelectorAll('[part~="row"]')]
          [i]!.getAttribute('part')!
          .includes('changed'),
      );
    expect(marked()).toEqual(['Width', 'Locked']);
    await grid.setValue('plain', 'y');
    await grid.updateComplete;
    expect(marked()).not.toContain('Plain');
    const button = getRow(grid, 'width').querySelector('[part="reset"]')!;
    expect(button.getAttribute('aria-label')).toBe('Reset Width to default');
    expect(getRow(grid, 'width').textContent).toContain('modified');
    const resets = listen(grid, 'war-property-reset');
    await grid.resetAll();
    expect(resets).toEqual([{ keys: ['width'] }]);
    expect(grid.value).toMatchObject({ width: 10, locked: 2, plain: 'y' });
    await grid.setValue('colors', ['south']);
    await grid.resetProperty('colors');
    expect(resets.at(-1)).toEqual({ keys: ['colors'] });
    expect(grid.value).toMatchObject({ colors: ['north'] });
    await grid.setValue('width', 3);
    grid.showModifiedIndicator = false;
    await grid.updateComplete;
    expect(getRow(grid, 'width').getAttribute('part')).not.toContain('changed');
  });
});

describe('war-property-grid constraints', () => {
  const server = () => ({ port: 80, host: 'db', ratio: 0.1 });

  it('PROP-A02-F07 checks limits, steps and patterns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({
      descriptors: {
        port: {
          constraints: {
            required: true,
            min: 1,
            max: 100,
            message: '{label}: {value} is not in {min}-{max}',
          },
        },
        host: { constraints: { pattern: '[a-z]+', minLength: 2 } },
        ratio: { constraints: { step: 0.1 } },
      },
      value: server(),
    });
    const checks = listen(grid, 'war-validation-change');
    const port = getEditor(grid, 'port');
    expect([port.min, port.max]).toEqual(['1', '100']);
    await setEditorValue(grid, port, '500');
    expect(getError(grid, 'port')).toBe('Port: 500 is not in 1-100');
    expect(getEditor(grid, 'port').getAttribute('aria-invalid')).toBe('true');
    const id = getEditor(grid, 'port').getAttribute('aria-errormessage')!;
    expect(getRoot(grid).getElementById(id)).not.toBeNull();
    expect(grid.value).toMatchObject({ port: 80 });
    await setEditorValue(grid, getEditor(grid, 'port'), '100');
    await setEditorValue(grid, getEditor(grid, 'host'), 'db1');
    expect(getError(grid, 'host')).toBeTruthy();
    await setEditorValue(grid, getEditor(grid, 'ratio'), '0.7');
    expect(getError(grid, 'ratio')).toBeUndefined();
    await setEditorValue(grid, getEditor(grid, 'ratio'), '0.75');
    expect(getError(grid, 'ratio')).toContain('0.1');
    await settle();
    expect(checks[0]).toMatchObject({ key: 'port', valid: false });
    expect(checks[1]).toEqual({ key: 'port', valid: true, messages: [] });
    grid.invalidCommitPolicy = 'allowAndFlag';
    await setEditorValue(grid, getEditor(grid, 'port'), '500');
    expect(grid.value).toMatchObject({ port: 500 });
    expect(getError(grid, 'port')).toContain('500');
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('500 is not in'),
    );
    checks.length = 0;
    grid.descriptors = { port: { constraints: { min: 1, max: 1000 } } };
    await grid.updateComplete;
    await settle();
    expect(getError(grid, 'port')).toBeUndefined();
    expect(checks).toContainEqual({ key: 'port', valid: true, messages: [] });
    grid.descriptors = {
      port: { constraints: { min: 9, max: 1 } },
      host: { constraints: { pattern: '[' } },
    };
    await grid.updateComplete;
    expect(getError(grid, 'port')).toBeUndefined();
    expect(warn.mock.calls.join()).toContain('greater than max');
    expect(warn.mock.calls.join()).toContain('is not valid');
  });
});

describe('war-property-grid options', () => {
  const align = [
    { value: 'start', label: 'Left' },
    { value: 'center', label: 'Center', icon: '*' },
    { value: 'justify', label: 'Justify', disabled: true },
  ];

  it('PROP-A02-F08 offers labels, stores values and flags strangers', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const grid = await createGrid({
      descriptors: {
        drop: { options: align },
        radio: { options: align, editor: 'radio' },
        seg: { options: [1, 2, 2], editor: 'segmented' },
        tag: { options: align, allowCustomValue: true },
        bad: { options: ['a'] },
        many: { options: Array.from({ length: 501 }, (_, i) => i) },
      },
      value: {
        drop: 'start',
        radio: 'start',
        seg: 1,
        tag: 'mine',
        bad: 'zz',
        many: 3,
      },
    });
    const drop = getEditor(grid, 'drop') as unknown as HTMLSelectElement;
    expect([...drop.options].map((o) => o.textContent.trim())).toEqual([
      'Left',
      '* Center',
      'Justify',
    ]);
    expect(drop.options[2]!.disabled).toBe(true);
    expect(getRow(grid, 'bad').textContent).toContain('(unknown: zz)');
    expect(getError(grid, 'bad')).toBeTruthy();
    expect(getError(grid, 'tag')).toBeUndefined();
    await vi.waitFor(() =>
      expect(
        getRow(grid, 'radio').querySelector('[type="radio"]'),
      ).not.toBeNull(),
    );
    const group = getRow(grid, 'radio').querySelector('[role="radiogroup"]')!;
    const radios = [...group.querySelectorAll('input')];
    expect(radios[2]!.getAttribute('aria-disabled')).toBe('true');
    radios[1]!.click();
    await grid.updateComplete;
    expect(grid.value).toMatchObject({ radio: 'center' });
    await setEditorValue(grid, getEditor(grid, 'tag'), 'Left');
    expect(grid.value).toMatchObject({ tag: 'start' });
    await setEditorValue(grid, getEditor(grid, 'tag'), 'other');
    expect(grid.value).toMatchObject({ tag: 'other' });
    expect(getEditor(grid, 'many').getAttribute('list')).toBeTruthy();
    expect(warn.mock.calls.join()).toContain('repeated');
  });
});

describe('war-property-grid inference', () => {
  const sample = () => ({
    name: 'api',
    retries: 3,
    on: true,
    since: new Date(2026, 0, 2),
    day: '2026-01-02',
    shade: ['#', 'abc'].join(''),
    nested: { deep: { leaf: 1 } },
    list: [1],
    none: null,
    big: 1n,
    run: () => 1,
    get total() {
      return 4;
    },
  });

  it('PROP-A02-F13 infers descriptors and reports them as data', async () => {
    const grid = document.createElement('war-property-grid');
    const events = listen(grid, 'war-descriptors-resolved');
    Object.assign(grid, { inferDescriptors: true, value: sample() });
    document.body.append(grid);
    await vi.waitFor(() => expect(events.length).toBeGreaterThan(0));
    const resolved = grid.getResolvedDescriptors();
    const types = Object.fromEntries(resolved.map((d) => [d.key, d.type]));
    expect(types).toMatchObject({
      name: 'text',
      retries: 'number',
      on: 'boolean',
      since: 'date',
      day: 'text',
      shade: 'text',
      nested: 'object',
      'nested.deep.leaf': 'number',
      list: 'array',
      none: 'unknown',
      big: 'opaque',
    });
    expect(types).not.toHaveProperty('run');
    expect(resolved.find((d) => d.key === 'total')!.readOnly).toBe(true);
    expect(() => structuredClone(resolved)).not.toThrow();
    grid.inferenceRules = { semanticStrings: true };
    grid.inferenceDepth = 0;
    await grid.updateComplete;
    const next = grid.getResolvedDescriptors();
    expect(next.find((d) => d.key === 'day')!.type).toBe('date');
    expect(next.find((d) => d.key === 'shade')!.type).toBe('color');
    expect(next.map((d) => d.key)).not.toContain('nested.deep');
    expect(getRow(grid, 'nested').hasAttribute('aria-expanded')).toBe(false);
    grid.inferDescriptors = false;
    await grid.updateComplete;
    expect(grid.getResolvedDescriptors()).toEqual([]);
  });

  it('PROP-A02-F13 draws a thousand keys within its time budget', async () => {
    const value = Object.fromEntries(
      Array.from({ length: 1100 }, (_, i) => [`k${i}`, i]),
    );
    const start = performance.now();
    const grid = await createGrid({ value });
    expect(grid.getResolvedDescriptors()).toHaveLength(1100);
    expect(performance.now() - start).toBeLessThan(8000);
  });
});
