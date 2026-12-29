import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../index.js';
import { createPropertyGridApi } from './create-property-grid-api.js';
import type { WarPropertyGridApiOptions } from './api-types.js';
import {
  createGrid,
  getEditor,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const wait = () => new Promise((done) => setTimeout(done, 30));

const open = async (options: WarPropertyGridApiOptions = {}) => {
  const value = { width: 1, color: 'ABC', font: { size: 2 } };
  const grid = await createGrid({ value });
  const api = createPropertyGridApi(grid, options);
  await wait();
  return { grid, api, value };
};

describe('events (PROP-A27-F19 to F25)', () => {
  it('sends the events of one edit in order, and lets them change it', async () => {
    const { grid, api } = await open();
    const seen: string[] = [];
    const types = [
      'selectionChange',
      'editStart',
      'beforeChange',
      'change',
      'editEnd',
    ] as const;
    for (const type of types)
      api.on(type, (event) => seen.push(`${event.type}:${event.path}`));
    api.on('beforeChange', (event) =>
      event.setValue(String(event.newValue).toLowerCase()),
    );
    const input = getEditor(grid, 'color');
    input.focus();
    await setEditorValue(grid, input, 'XYZ');
    input.blur();
    await grid.updateComplete;
    expect(seen).toEqual(types.map((type) => `${type}:color`));
    expect(api.getValue('color')).toBe('xyz');
    expect(api.getSelection()).toBe('color');
  });

  it('cancels, also after a promise, and blocks editing', async () => {
    const { grid, api } = await open();
    const stop = api.on('beforeChange', (event) =>
      event.waitUntil(Promise.resolve(false)),
    );
    await api.setValue('width', 9);
    expect(api.getValue('width')).toBe(1);
    stop();
    stop();
    api.once('beforeChange', (event) => event.preventDefault());
    await api.setValue('width', 9);
    expect(api.getValue('width')).toBe(1);
    api.on('editStart', (event) => event.preventDefault());
    expect(await api.beginEdit('width')).toBe(false);
    expect(grid.shadowRoot!.activeElement).toBe(getRow(grid, 'width'));
  });

  it('asks before the rules, and checks a replaced value', async () => {
    const validate = vi.fn((value: unknown) => (value === 0 ? 'zero' : ''));
    const grid = await createGrid({
      value: { width: 1 },
      descriptors: { width: { validate } },
    });
    const api = createPropertyGridApi(grid);
    await wait();
    const stop = api.on('beforeChange', (event) => event.preventDefault());
    validate.mockClear();
    await api.setValue('width', 0);
    expect(validate.mock.calls.map(([asked]) => asked)).not.toContain(0);
    stop();
    api.on('beforeChange', (event) => event.setValue(0));
    await api.setValue('width', 5);
    expect(api.getValue('width')).toBe(1);
  });

  it('runs by priority, survives a throw and ends with a signal', async () => {
    const { api } = await open();
    const order: number[] = [];
    const group = new AbortController();
    const fail = vi.spyOn(console, 'error').mockImplementation(() => {});
    api.on('expand', () => order.push(1), { signal: group.signal });
    api.on(
      'expand',
      () => {
        order.push(2);
        throw new Error('no');
      },
      { priority: 5 },
    );
    await api.expandPath('font');
    group.abort();
    await api.collapsePath('font');
    expect(order).toEqual([2, 1, 2]);
    fail.mockRestore();
  });

  it('keeps a node closed when told, and tells what a refresh changed', async () => {
    const { api, value } = await open();
    const stop = api.on('beforeExpand', (event) => event.preventDefault());
    await api.expandPath('font');
    expect(api.isExpanded('font')).toBe(false);
    stop();
    value.width = 30;
    expect(await api.refresh()).toEqual({ changed: ['width'] });
  });

  it('validates with slow checks and warnings', async () => {
    const { grid, api } = await open({
      validators: {
        width: () => Promise.resolve('too small'),
        color: () => ({ message: 'dark', severity: 'warning' }),
      },
    });
    const result = await api.validate({ focusFirstInvalid: true });
    expect(result.valid).toBe(false);
    expect(result.errors.map((error) => error.severity)).toEqual([
      'error',
      'warning',
    ]);
    expect(getEditor(grid, 'width').getAttribute('aria-invalid')).toBe('true');
    await api.setValue('width', 2);
    expect(api.isValid()).toBe(true);
  });
});
