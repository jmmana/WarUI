import { describe, expect, it } from 'vitest';
import { generateGridSchemaColumns } from './schema-columns.js';

describe('schema columns', () => {
  const schema = [
    { name: 'id', type: 'number' },
    { name: 'secret', type: 'string' },
    {
      name: 'owner',
      type: 'object',
      relation: { fields: [{ name: 'name', type: 'string' }] },
    },
  ];
  it('skips relations by default and omits fields', () => {
    expect(
      generateGridSchemaColumns(schema, { omit: ['secret'] }).map((c) => c.id),
    ).toEqual(['id']);
  });
  it('expands relations with dotted ids', () => {
    const c = generateGridSchemaColumns(schema, { expandRelations: true });
    expect(c.map((x) => x.id)).toEqual(['id', 'secret', 'owner.name']);
    expect(c[2]?.header).toBe('Owner Name');
  });
});
