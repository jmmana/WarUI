import { describe, expect, it } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import './full.js';

describe('server rendered inline picker', () => {
  it('has the calendar and is not hidden with the full entry', async () => {
    const markup = await renderToString({
      tag: 'war-date-time-picker',
      attributes: { display: 'inline', value: '2024-05-10T09:30' },
    });
    expect(markup).toContain('data-cell');
    expect(markup.slice(0, markup.indexOf('<template'))).not.toContain(
      'data-panel-pending',
    );
  });
});
