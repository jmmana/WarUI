import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../index.js';
import { createPropertyGridApi } from './create-property-grid-api.js';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { WarPropertyGridApiOptions } from './api-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (
  value: object,
  descriptors: WarPropertyGrid['descriptors'],
  options: WarPropertyGridApiOptions = {},
) => {
  const grid = await createGrid({ value, descriptors });
  const api = createPropertyGridApi(grid, { validation: {}, ...options });
  grid.requestUpdate();
  await grid.updateComplete;
  return { grid, api };
};

const getEditor = (grid: WarPropertyGrid, key: string) =>
  getRow(grid, key).querySelector<HTMLInputElement>('[part="editor"]')!;

const getMessages = (grid: WarPropertyGrid, key: string): string[] =>
  [
    ...getRow(grid, key).querySelectorAll(
      '[data-validation="message"] [data-validation="text"]',
    ),
  ].map((node) => node.textContent);

const applyTyped = (grid: WarPropertyGrid, key: string, text: string) => {
  const editor = getEditor(grid, key);
  editor.focus();
  editor.value = text;
  editor.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  editor.dispatchEvent(new Event('change'));
};

describe('property grid validation', () => {
  it('applies required, range, pattern and length', async () => {
    const value = {
      name: '',
      count: 75,
      host: 'Web_01',
      tags: [],
      flag: false,
    };
    const { grid, api } = await open(value, {
      name: { validation: { required: true } },
      count: { validation: { min: 1, max: 50 } },
      host: {
        validation: {
          pattern: /^[a-z0-9-]+$/g,
          patternMessage: 'Lowercase only.',
        },
      },
      tags: { validation: { minLength: 1 } },
      flag: { validation: { required: true } },
    });
    await vi.waitFor(() =>
      expect(getMessages(grid, 'name')).toEqual([
        'name is required.'.replace('name', 'Name'),
      ]),
    );
    expect(getMessages(grid, 'count')).toEqual(['Must be at most 50.']);
    expect(getMessages(grid, 'host')).toEqual(['Lowercase only.']);
    expect(getMessages(grid, 'tags')).toEqual(['At least 1 item required.']);
    expect(getMessages(grid, 'flag')).toEqual([]);
    const editor = getEditor(grid, 'name');
    expect(editor.getAttribute('aria-required')).toBe('true');
    expect(editor.getAttribute('aria-invalid')).toBe('true');
    const id = getRow(grid, 'name').querySelector(
      '[data-validation="message"]',
    )!.id;
    expect(editor.getAttribute('aria-describedby')).toContain(id);
    expect(api.getMessageElementId('name')).toBe(
      id.slice(0, id.lastIndexOf('-')),
    );
    expect(api.getValidationState()).toMatchObject({
      valid: false,
      errorCount: 4,
    });
  });

  it('keeps a refused value out of the object until Escape', async () => {
    const value = { port: 8080 };
    const { grid, api } = await open(value, {
      port: { validation: { min: 1, max: 65535 } },
    });
    const blocked = vi.fn();
    api.on('commitBlocked', blocked);
    applyTyped(grid, 'port', '70000');
    await vi.waitFor(() =>
      expect(getMessages(grid, 'port')).toEqual(['Must be at most 65,535.']),
    );
    expect(value.port).toBe(8080);
    expect(blocked).toHaveBeenCalledOnce();
    await vi.waitFor(() =>
      expect(
        document.querySelector('[data-war-live-region="assertive"]')!
          .textContent,
      ).toBe('Must be at most 65,535.'),
    );
    getEditor(grid, 'port').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      }),
    );
    await vi.waitFor(() => expect(getMessages(grid, 'port')).toEqual([]));
    expect(getEditor(grid, 'port').value).toBe('8080');
  });

  it('hides errors until a submit and blocks only blocking severities', async () => {
    const { grid, api } = await open(
      { name: '', timeout: 400 },
      {
        name: { validation: { required: true } },
        timeout: { validation: { max: 300, severity: { max: 'warning' } } },
      },
      {
        validation: { showErrorsWhen: 'submitted', summary: { enabled: true } },
      },
    );
    expect(getMessages(grid, 'name')).toEqual([]);
    expect(api.isValid()).toBe(false);
    const result = await api.validate({ focusFirstInvalid: true });
    expect(result.results.map((one) => one.severity)).toEqual([
      'error',
      'warning',
    ]);
    await vi.waitFor(() =>
      expect(
        grid.shadowRoot!.querySelectorAll('[data-validation="item"]'),
      ).toHaveLength(2),
    );
    api.resetValidationState();
    await vi.waitFor(() => expect(getMessages(grid, 'name')).toEqual([]));
  });

  it('runs cross, conditional and object rules', async () => {
    const value = { low: 10, high: 5, proxy: false, url: '' };
    const { grid, api } = await open(
      value,
      {
        url: {
          validation: { requiredWhen: (o: { proxy: boolean }) => o.proxy },
        },
      },
      {
        validation: {
          crossPropertyRules: [
            {
              dependsOn: ['low', 'high'],
              validate: (o: { low: number; high: number }) =>
                o.low > o.high ? 'Low is over high.' : null,
            },
          ],
          objectValidators: [() => 'Totals differ.'],
          objectRulesAlways: true,
        },
      },
    );
    await vi.waitFor(() =>
      expect(getMessages(grid, 'low')).toEqual(['Low is over high.']),
    );
    expect(getMessages(grid, 'high')).toEqual(['Low is over high.']);
    expect(
      grid.shadowRoot!.querySelector('[data-validation="banner"]')!.textContent,
    ).toContain('Totals differ.');
    await api.setValue('low', 4);
    await vi.waitFor(() => expect(getMessages(grid, 'high')).toEqual([]));
    await api.setValue('proxy', true);
    await vi.waitFor(() =>
      expect(getMessages(grid, 'url')).toEqual(['Url is required.']),
    );
  });

  it('checks async, times out and takes server errors', async () => {
    const value = {
      name: 'logs',
      other: 'x',
      list: [{ key: 'a' }, { key: 'a' }],
    };
    const { grid, api } = await open(
      value,
      {
        name: {
          validation: {
            asyncValidators: [
              (v: string) => Promise.resolve(v === 'logs' ? 'Taken.' : null),
            ],
          },
        },
        other: {
          validation: {
            asyncValidators: [() => new Promise<null>(() => undefined)],
          },
        },
        list: { validation: { unique: 'key' } },
      },
      { validation: { asyncTimeoutMs: 20 } },
    );
    const result = await api.validate();
    expect(result.results.map((one) => one.ruleId).sort()).toEqual([
      'custom',
      'timeout',
      'unique',
      'unique',
      'unique',
    ]);
    api.clearErrors();
    api.setErrors([
      { path: 'name', message: 'Over quota.' },
      { path: 'nope', message: 'Lost.' },
    ]);
    await vi.waitFor(() =>
      expect(getMessages(grid, 'name')).toEqual(['Over quota.']),
    );
    expect(api.getErrors({ source: 'server' }).map((one) => one.path)).toEqual([
      null,
      'name',
    ]);
    await api.setValue('name', 'free');
    await vi.waitFor(() => expect(getMessages(grid, 'name')).toEqual([]));
  });
});

describe('property grid validation, the edges', () => {
  it('reads dates as local days, waits once and keeps the counts', async () => {
    const reasons: string[] = [];
    const check = vi.fn(() => Promise.resolve(null));
    const { grid, api } = await open(
      { day: '2026-03-01', name: 'a' },
      {
        day: {
          validation: {
            min: new Date(2026, 2, 1),
            validators: [(_: never, c) => void reasons.push(c.trigger)],
          },
        },
        name: { validation: { asyncValidators: [check] } },
      },
      { validation: { summary: { enabled: true } } },
    );
    await api.setValue('name', 'b');
    await vi.waitFor(() => expect(reasons).toContain('programmatic'));
    expect(check).toHaveBeenCalledOnce();
    expect(api.getErrors()).toEqual([]);
    api.setErrors([{ path: 'name', message: 'Refused.' }], { source: 'api' });
    await vi.waitFor(() =>
      expect(
        grid.shadowRoot!.querySelector('[data-validation="summary"] h3')!
          .textContent,
      ).toContain('1'),
    );
  });
});
