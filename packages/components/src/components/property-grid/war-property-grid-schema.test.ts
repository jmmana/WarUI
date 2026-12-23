import { afterEach, describe, expect, it } from 'vitest';
import {
  createGrid,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import { getSchemaDescriptors } from './schema-descriptors.js';
import './locales/es.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const listen = (grid: EventTarget, name: string) => {
  const seen: unknown[] = [];
  grid.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

const WEBHOOK = {
  type: 'object',
  required: ['url'],
  properties: {
    url: { type: 'string', format: 'uri', title: 'Address' },
    events: { type: 'array', items: { enum: ['push', 'tag'] }, minItems: 1 },
    retries: {
      type: 'integer',
      minimum: 0,
      maximum: 5,
      default: 3,
      description: 'Tries',
      'x-war-category': 'Delivery',
    },
    secret: { type: ['string', 'null'], writeOnly: true, 'x-war-order': 1 },
    id: { type: 'string', readOnly: true, dependentRequired: {} },
  },
};

describe('war-property-grid schema', () => {
  it('PROP-A02-F17 maps the keywords and tells the unsupported ones', () => {
    const read = getSchemaDescriptors(WEBHOOK);
    expect(read.descriptors).toMatchObject({
      url: { label: 'Address', constraints: { required: true } },
      events: {
        type: 'array',
        constraints: { minItems: 1 },
        itemDescriptor: { options: ['push', 'tag'] },
      },
      retries: {
        type: 'number',
        defaultValue: 3,
        description: 'Tries',
        category: 'Delivery',
        constraints: { min: 0, max: 5, step: 1 },
      },
      secret: { type: 'string', editor: 'password', order: 1 },
      id: { readOnly: true },
    });
    expect(read.diagnostics).toMatchObject([
      {
        code: 'WPG-D008',
        severity: 'info',
        path: '/properties/id/dependentRequired',
      },
    ]);
    expect(
      getSchemaDescriptors(WEBHOOK, {
        requiredAsConstraint: false,
        extensions: false,
        keywordMapping: { dependentRequired: () => ({ label: 'Own' }) },
      }),
    ).toMatchObject({
      descriptors: { id: { label: 'Own' }, secret: { editor: 'password' } },
    });
    expect(getSchemaDescriptors({ properties: { a: false } })).toMatchObject({
      descriptors: { a: { hidden: true } },
    });
    for (const bad of [null, 'text', { properties: 3 }])
      expect(getSchemaDescriptors(bad).valid).toBe(false);
  });

  it('PROP-A02-F17 draws a schema and refuses what it forbids', async () => {
    const grid = await createGrid({
      schema: WEBHOOK,
      value: {
        url: 'https://example.com',
        events: ['push'],
        retries: 2,
        secret: 's',
        id: '1',
        extra: 1,
      },
    });
    expect(getLabels(grid)).toEqual(
      expect.arrayContaining(['Address', 'retries']),
    );
    expect(getRow(grid, 'extra')).toBeUndefined();
    expect(getEditor(grid, 'secret').type).toBe('password');
    expect(getEditor(grid, 'id').readOnly).toBe(true);
    await setEditorValue(grid, getEditor(grid, 'retries'), '1.5');
    expect((grid.value as { retries: number }).retries).toBe(2);
    grid.schema = 'broken';
    await grid.updateComplete;
    expect(getRoot(grid).querySelector('[role="alert"]')).not.toBeNull();
    expect(getRoot(grid).querySelector('[data-row]')).toBeNull();
  });
});

describe('war-property-grid merge', () => {
  const sources = () => ({
    schema: {
      properties: {
        size: { type: 'integer', title: 'Schema size', minimum: 2, maximum: 9 },
        kind: { type: 'string' },
      },
    },
    descriptors: {
      size: { label: 'My size', constraints: { min: 4, max: 20 } },
      note: { label: 'Note' },
    },
    value: { size: 5, kind: 'a', note: 'n', other: 1 },
  });

  it('PROP-A02-F19 merges field by field, by precedence', async () => {
    const given = sources();
    const copy = JSON.stringify(given.descriptors);
    const grid = await createGrid(given);
    expect(getLabels(grid)).toEqual(['My size', 'kind', 'Note']);
    expect(getEditor(grid, 'size').getAttribute('min')).toBe('4');
    expect(getEditor(grid, 'size').getAttribute('max')).toBe('20');
    grid.mergeFieldStrategies = { constraints: 'intersect' };
    await grid.updateComplete;
    expect(getEditor(grid, 'size').getAttribute('max')).toBe('9');
    grid.sourcePrecedence = ['schema', 'explicit'];
    await grid.updateComplete;
    expect(getLabels(grid)[0]).toBe('Schema size');
    grid.mergeStrategy = 'explicit';
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['Schema size', 'Note']);
    grid.mergeStrategy = 'intersection';
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['Schema size']);
    grid.mergeStrategy = 'union';
    grid.sourcePrecedence = undefined;
    grid.descriptorSources = ['explicit'];
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['My size', 'Note']);
    expect(JSON.stringify(given.descriptors)).toBe(copy);
  });

  it('PROP-A02-F19 clears with null and tells an empty range', async () => {
    const given = sources();
    const grid = await createGrid({
      schema: given.schema,
      descriptors: {
        size: { label: null as unknown as string, constraints: { min: 12 } },
      },
      mergeFieldStrategies: { constraints: 'intersect' },
      value: given.value,
    });
    expect(getLabels(grid)[0]).toBe('size');
    const seen = listen(grid, 'war-descriptor-diagnostics');
    grid.mergeStrategy = 'union';
    grid.descriptorSources = ['explicit', 'schema'];
    await grid.updateComplete;
    await Promise.resolve();
    expect(seen).toMatchObject([
      { diagnostics: [{ code: 'WPG-D007', path: 'size' }] },
    ]);
  });
});

describe('war-property-grid schema messages', () => {
  const schema = {
    properties: {
      url: { type: 'string', format: 'uri' },
      mail: { type: 'string', format: 'email' },
      over: { type: 'number', exclusiveMinimum: 5 },
      under: { type: 'number', exclusiveMaximum: 5 },
      own: { type: 'number', exclusiveMinimum: 5 },
    },
  };
  const value = { url: 'x', mail: 'x', over: 5, under: 5, own: 1 };
  const errors = (grid: Parameters<typeof getRoot>[0]) =>
    Object.keys(value).map((key) =>
      getRow(grid, key).querySelector('[part="error"]')?.textContent?.trim(),
    );

  it('PROP-A02-F17 explains what a schema refuses, in words', async () => {
    const grid = await createGrid({
      schema,
      descriptors: { own: { constraints: { message: 'At least {value}+' } } },
      value,
    });
    expect(errors(grid)).toEqual([
      'Enter a valid web address',
      'Enter a valid email address',
      'Must be more than 5',
      'Must be less than 5',
      'At least 1+',
    ]);
    grid.translateText = (key) => (key === 'own.low' ? 'Too low' : undefined);
    grid.descriptors = { own: { constraints: { messageKey: 'own.low' } } };
    grid.locale = 'es';
    await grid.updateComplete;
    expect(errors(grid)).toEqual([
      'Escribe una dirección web válida',
      'Escribe un correo válido',
      'Debe ser mayor que 5',
      'Debe ser menor que 5',
      'Too low',
    ]);
  });

  it('PROP-A02-F17 writes schema and merge diagnostics in the page language', async () => {
    document.body.innerHTML = '';
    const seen: { code: string; message: string }[] = [];
    const listen = (event: Event) =>
      seen.push(
        ...(event as CustomEvent<{ diagnostics: typeof seen }>).detail
          .diagnostics,
      );
    document.addEventListener('war-descriptor-diagnostics', listen);
    document.documentElement.lang = 'es';
    await createGrid({
      diagnosticsLevel: 'info',
      schema: {
        properties: {
          a: { type: 'string', enum: ['x'], default: 'y', foo: 1 },
          b: { type: 'number', maximum: 1 },
        },
      },
      descriptors: { b: { type: 'string', constraints: { min: 2 } } },
      mergeFieldStrategies: { constraints: 'intersect' },
      value: { a: 'x', b: 1 },
    });
    await Promise.resolve();
    await createGrid({ schema: 3, value: { a: 1 } });
    await Promise.resolve();
    document.removeEventListener('war-descriptor-diagnostics', listen);
    document.documentElement.removeAttribute('lang');
    const message = (code: string) =>
      seen.find((d) => d.code === code)?.message;
    expect(message('WPG-D003')).toMatch(/^El valor por defecto/);
    expect(message('WPG-D007')).toMatch(/^Los límites combinados/);
    expect(message('WPG-D008')).toMatch(/^La palabra clave/);
    expect(message('WPG-D009')).toMatch(/^El esquema/);
    expect(message('WPG-D010')).toMatch(/^Las fuentes/);
  });
});
