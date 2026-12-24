import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getLabels, getRow } from './property-grid-test-utils.js';
import { exportDescriptors } from './export-descriptors.js';
import { exportAsJsonSchema } from './export-json-schema.js';
import { importDescriptors } from './import-descriptors.js';
import {
  getDescriptorProvenance,
  showProvenanceInspector,
} from './provenance.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const value = () => ({ size: 5, when: 'x', box: { top: 1 }, free: true });
const descriptors = () => ({
  size: {
    label: 'Size',
    category: 'Look',
    constraints: { min: 1, max: 9, required: true },
    validate: () => '',
  },
  when: {
    labelKey: 'when.label',
    defaultValue: new Date(Date.UTC(2026, 0, 1)),
  },
  box: { type: 'object', children: { top: { type: 'number', label: 'Top' } } },
});

describe('war-property-grid export', () => {
  it('PROP-A02-F26 round-trips WarUI JSON into the same grid', async () => {
    const grid = await createGrid({
      descriptors: descriptors(),
      value: value(),
    });
    const { output, warnings } = exportDescriptors(grid);
    expect(warnings).toEqual(['size.validate: a function cannot be exported']);
    const text = JSON.stringify(output);
    expect(JSON.stringify(exportDescriptors(grid).output)).toBe(text);
    const labels = getLabels(grid);
    const resolved = grid.getResolvedDescriptors();
    const second = await createGrid({ value: value() });
    expect(importDescriptors(second, text)).toEqual([]);
    await second.updateComplete;
    expect(getLabels(second)).toEqual(labels);
    expect(exportDescriptors(second).output).toEqual(JSON.parse(text));
    expect(second.getResolvedDescriptors()).toEqual(resolved);
    for (const bad of ['{', '3', { version: 1, descriptors: [{}] }])
      expect(importDescriptors(second, bad)).toMatchObject([
        { code: 'WPG-D009' },
      ]);
    expect(getLabels(second)).toEqual(labels);
  });

  it('PROP-A02-F26 writes a JSON Schema', async () => {
    const grid = await createGrid({
      descriptors: descriptors(),
      value: value(),
    });
    const { output, warnings } = exportAsJsonSchema(grid);
    expect(warnings).toEqual(['size.validate: a function cannot be exported']);
    expect(output).toMatchObject({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      required: ['size'],
      properties: {
        size: {
          type: 'number',
          title: 'Size',
          minimum: 1,
          maximum: 9,
          'x-war-category': 'Look',
        },
        when: { default: '2026-01-01T00:00:00.000Z' },
        box: { type: 'object', properties: { top: { type: 'number' } } },
        free: { type: 'boolean' },
      },
    });
    expect(
      JSON.stringify(exportAsJsonSchema(grid, { extensions: false }).output),
    ).not.toContain('x-war');
  });
});

describe('war-property-grid provenance', () => {
  it('PROP-A02-F20 says which source gave each field', async () => {
    const grid = await createGrid({
      schema: {
        properties: {
          size: { type: 'number', title: 'Schema size', maximum: 20 },
          box: { type: 'object', properties: { top: { type: 'number' } } },
        },
      },
      descriptors: descriptors(),
      value: value(),
    });
    const found = getDescriptorProvenance(grid, 'size');
    expect(JSON.parse(JSON.stringify(found))).toEqual(found);
    expect(found.find((f) => f.field === 'label')).toMatchObject({
      source: 'explicit',
      value: 'Size',
      overridden: [
        { source: 'schema', value: 'Schema size' },
        { source: 'inferred', value: 'Size' },
      ],
    });
    expect(found.find((f) => f.field === 'validate')!.value).toBe('[function]');
    expect(
      getDescriptorProvenance(grid, 'box').find(
        (f) => f.field === 'children.top.type',
      ),
    ).toMatchObject({ source: 'explicit' });
    expect(getDescriptorProvenance(grid, 'none')).toEqual([]);
    const stop = showProvenanceInspector(grid, document.body);
    getRow(grid, 'size').dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    const panel = () => document.querySelector('section')!;
    expect(panel().querySelector('del')!.textContent).toMatch(
      /^overridden by explicit: .*\(schema\)$/,
    );
    expect(
      panel().querySelectorAll('tbody th[scope="row"]').length,
    ).toBeGreaterThan(0);
    grid.sourcePrecedence = ['schema', 'explicit'];
    await grid.updateComplete;
    expect(panel().textContent).toContain('label"Schema size" (schema)');
    stop();
    expect(panel()).toBeNull();
  });
});
