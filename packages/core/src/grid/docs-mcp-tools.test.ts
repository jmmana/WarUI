import { describe, expect, it } from 'vitest';
import { createGridDocsMcpTools } from './docs-mcp-tools.js';

describe('docs mcp tools', () => {
  const t = createGridDocsMcpTools([
    { id: 'sort', version: '1.0', text: 'Sorting rows', framework: 'react' },
    { id: 'filter', version: '1.1', text: 'Filtering rows' },
  ]);
  it('searches and fetches', () => {
    expect(t.search_docs('rows')).toEqual(['sort', 'filter']);
    expect(t.search_docs('rows', 1)).toEqual(['sort']);
    expect(t.get_example('sort', 'vue')).toBeUndefined();
    expect(t.get_example('sort', 'react')).toBe('Sorting rows');
    expect(t.list_versions()).toEqual(['1.0', '1.1']);
  });
});
