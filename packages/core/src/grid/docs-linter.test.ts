import { describe, expect, it } from 'vitest';
import { lintGridDocsPage, scaffoldGridDocsPage } from './docs-linter.js';

describe('docs linter', () => {
  it('accepts scaffolded pages', () => {
    expect(lintGridDocsPage(scaffoldGridDocsPage('GRID-A30-F26', 'T'))).toEqual(
      [],
    );
  });
  it('reports problems', () => {
    const p = lintGridDocsPage({
      frontmatter: { featureId: 'bad', title: 'x' },
      body: ' ',
    });
    expect(p).toContain('missing frontmatter: status');
    expect(p).toContain('bad featureId: bad');
    expect(p).toContain('empty body');
  });
});
