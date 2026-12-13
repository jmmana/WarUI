import { describe, expect, it } from 'vitest';
import { runNlQuery, schemaOnlyPayload } from './ai-nl-highlight.js';

const rows = [
  { id: 'a', price: 5, name: 'Pen' },
  { id: 'b', price: 50, name: 'Lamp' },
];
describe('nl highlight', () => {
  it('matches rows locally', () => {
    expect(runNlQuery(rows, { field: 'price', op: 'gt', value: 10 })).toEqual([
      'b',
    ]);
    expect(
      runNlQuery(rows, { field: 'name', op: 'contains', value: 'pe' }),
    ).toEqual(['a']);
  });
  it('sends only the schema', () => {
    expect(schemaOnlyPayload(rows)).toEqual([
      { field: 'id', type: 'string' },
      { field: 'price', type: 'number' },
      { field: 'name', type: 'string' },
    ]);
  });
});
