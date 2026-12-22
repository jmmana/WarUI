import { describe, expect, it } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import './full.js';

describe('war-property-grid server rendering', () => {
  it('renders the rows on the server', async () => {
    const markup = await renderToString({
      tag: 'war-property-grid',
      properties: { value: { title: 'Home', count: 2 } },
    });
    expect(markup).toContain('treegrid');
    expect(markup).toContain('Title');
  });
});
