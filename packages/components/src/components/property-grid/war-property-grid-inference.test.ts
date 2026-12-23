import { afterEach, describe, expect, it } from 'vitest';
import {
  createGrid,
  getEditor,
  getLabels,
  getRow,
} from './property-grid-test-utils.js';
import {
  getDecoratedDescriptors,
  WarCategory,
  WarConstraints,
  WarHidden,
  WarProperty,
  type WarPropertyDecorator,
} from './decorators.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-property-grid inference rules', () => {
  it('PROP-A02-F14 filters, names, groups and overrides what it infers', async () => {
    const value = {
      maxRetryCount: 1,
      htmlURL: 'x',
      padding2X: 2,
      _secret: 3,
      borderWidth: 4,
      borderStyle: 'solid',
    };
    const grid = await createGrid({
      inferenceRules: { exclude: '_*', categoryStrategy: 'prefix' },
      descriptorOverrides: {
        maxRetryCount: { description: 'Tries', readOnly: true },
        _secret: { label: 'Secret' },
      },
      value,
    });
    expect(getLabels(grid)).toEqual(
      expect.arrayContaining(['Max retry count', 'Html URL', 'Border width']),
    );
    expect(getLabels(grid)).not.toContain('Secret');
    expect(getEditor(grid, 'maxRetryCount').readOnly).toBe(true);
    expect(
      grid.getResolvedDescriptors().find((d) => d.key === 'borderWidth'),
    ).toMatchObject({ category: 'Border', type: 'number' });
    grid.inferenceRules = { include: 'border?????', labelStrategy: 'raw' };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['borderWidth', 'borderStyle']);
    grid.inferenceRules = {
      include: ['html*', '_*'],
      exclude: '_*',
      labelStrategy: (key, path) => `${key}:${path.length}`,
    };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['htmlURL:1']);
    grid.inferenceRules = { include: 'max*', labelStrategy: 'title' };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['Max Retry Count']);
  });
});

/** Runs a decorator as a TC39 compiler does. */
function decorate(
  decorator: WarPropertyDecorator,
  metadata: object,
  name: string,
  isStatic = false,
): void {
  decorator(undefined, { name, metadata, static: isStatic });
}

describe('war-property-grid decorators', () => {
  it('PROP-A02-F15 reads both kinds of decorator, inherited fields first', async () => {
    class Person {
      name = 'Ana';
      notes = 'n';
      extra = 'e';
    }
    // Legacy: `(prototype, key)`.
    WarProperty({ label: 'Full name' })(Person.prototype, 'name');
    WarCategory('Identity')(Person.prototype, 'name');
    class Employee extends Person {
      salary = 10;
    }
    // Standard: `(value, context)`.
    const metadata = {};
    Object.defineProperty(
      Employee,
      (Symbol as { metadata?: symbol }).metadata!,
      {
        value: metadata,
      },
    );
    decorate(WarConstraints({ min: 0 }), metadata, 'salary');
    decorate(WarHidden(), metadata, 'notes');
    decorate(WarProperty(), metadata, 'fixed', true);
    const list = getDecoratedDescriptors(new Employee());
    expect(list).toEqual([
      { key: 'name', label: 'Full name', category: 'Identity' },
      { key: 'salary', constraints: { min: 0 } },
      { key: 'notes', hidden: true },
    ]);
    expect(getDecoratedDescriptors(Employee)).toBe(list);
    expect(getDecoratedDescriptors({})).toEqual([]);
    const grid = await createGrid({ value: new Employee() });
    expect(getLabels(grid)).toEqual([
      'Identity',
      'Full name',
      'Misc',
      'salary',
    ]);
    expect(getEditor(grid, 'salary').getAttribute('min')).toBe('0');
    grid.inferDescriptors = true;
    await grid.updateComplete;
    expect(getRow(grid, 'extra')).toBeTruthy();
    grid.descriptors = { extra: { label: 'Listed' } };
    grid.inferDescriptors = false;
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual([
      'Identity',
      'Full name',
      'Misc',
      'salary',
      'Listed',
    ]);
    grid.descriptorSource = 'decorators';
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual([
      'Identity',
      'Full name',
      'Misc',
      'salary',
    ]);
  });
});
