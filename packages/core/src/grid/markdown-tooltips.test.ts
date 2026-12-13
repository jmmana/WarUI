import { describe, expect, it } from 'vitest';
import { renderGridTooltipMarkdown } from './markdown-tooltips.js';

describe('markdown tooltips', () => {
  it('splits into typed segments', () => {
    expect(renderGridTooltipMarkdown('Use **sort** via `api.sort`')).toEqual([
      { type: 'text', text: 'Use ' },
      { type: 'bold', text: 'sort' },
      { type: 'text', text: ' via ' },
      { type: 'code', text: 'api.sort' },
    ]);
  });
  it('strips html tags', () => {
    expect(renderGridTooltipMarkdown('<img src=x onerror=1>hi')[0]?.text).toBe(
      'hi',
    );
  });
});
