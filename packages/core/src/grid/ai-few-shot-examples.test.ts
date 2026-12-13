import { describe, expect, it } from 'vitest';
import { buildAiContext, validateAiExamples } from './ai-few-shot-examples.js';

const ex = [
  { user: 'sort by price', commands: [{ op: 'sort' }], reply: 'Done' },
];
describe('few-shot examples', () => {
  it('validates ops', () => {
    expect(validateAiExamples(ex, ['sort'])).toEqual([]);
    expect(validateAiExamples(ex, ['filter'])).toEqual([0]);
  });
  it('includes examples in context', () => {
    const c = buildAiContext(ex, 'hide id');
    expect(c).toHaveLength(3);
    expect(c[2]?.content).toBe('hide id');
  });
});
