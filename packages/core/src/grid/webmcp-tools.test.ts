import { describe, expect, it } from 'vitest';
import { createGridTools } from './webmcp-tools.js';

const defs = [
  {
    name: 'sort',
    scope: 'view',
    required: ['column'],
    run: (a: Record<string, unknown>) => a.column,
  },
  { name: 'delete', scope: 'data', required: [], run: () => 1 },
];
describe('createGridTools', () => {
  it('lists only granted scopes', () => {
    expect(createGridTools(defs, { scopes: ['view'] }).listTools()).toEqual([
      'sort',
    ]);
  });
  it('validates arguments', () => {
    const t = createGridTools(defs, { scopes: ['view'] });
    expect(t.callTool('sort', {}).ok).toBe(false);
    expect(t.callTool('sort', { column: 'a' })).toEqual({
      ok: true,
      value: 'a',
    });
    expect(t.callTool('delete').ok).toBe(false);
  });
});
