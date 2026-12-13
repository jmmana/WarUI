import { describe, expect, it } from 'vitest';
import { buildGridLlmsTxt } from './llms-txt.js';

describe('llms.txt', () => {
  it('builds index, full text and paths', () => {
    const r = buildGridLlmsTxt(
      'WarGrid',
      [{ path: 'sorting', title: 'Sorting', summary: 's', markdown: 'body' }],
      '1.0',
    );
    expect(r.index).toContain('- [Sorting](/1.0/sorting.md): s');
    expect(r.full).toContain('## Sorting');
    expect(r.markdownPaths).toEqual(['/1.0/sorting.md']);
  });
});
