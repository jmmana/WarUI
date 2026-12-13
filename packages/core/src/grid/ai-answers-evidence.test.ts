import { describe, expect, it } from 'vitest';
import { buildAiAnswer, evidenceLink } from './ai-answers-evidence.js';

describe('ai answers', () => {
  it('limits choices to five', () => {
    const r = buildAiAnswer('', [], ['a', 'b', 'c', 'd', 'e', 'f', 'g']);
    expect('choices' in r && r.choices).toHaveLength(5);
  });
  it('lists evidence', () => {
    const e = { op: 'filter', args: { col: 'a b', v: 1 } };
    expect(buildAiAnswer('42', [e])).toEqual({ answer: '42', evidence: [e] });
    expect(evidenceLink(e)).toBe('#filter?col=a%20b&v=1');
  });
});
