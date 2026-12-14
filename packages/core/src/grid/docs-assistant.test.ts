import { describe, expect, it } from 'vitest';
import { createGridDocsAssistant } from './docs-assistant.js';

describe('docs assistant', () => {
  const sources = [
    { id: 'sort', title: 'Sorting', text: 'Click a header to sort rows' },
  ];
  it('is off by default', () => {
    expect(
      createGridDocsAssistant({ sources }).ask('sort rows'),
    ).toBeUndefined();
  });
  it('cites sources and admits no match', () => {
    const a = createGridDocsAssistant({ enabled: true, sources });
    expect(a.ask('how do I sort rows')?.sources).toEqual(['sort']);
    expect(a.ask('zzzz qqqq')?.sources).toEqual([]);
  });
});
