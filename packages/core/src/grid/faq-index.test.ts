import { describe, expect, it } from 'vitest';
import { createGridFaq } from './faq-index.js';

describe('faq index', () => {
  const faq = createGridFaq([
    { id: 'sort', question: 'How do I sort?', answer: 'Click a header.' },
    {
      id: 'pin',
      question: 'Can I pin columns?',
      answer: 'Yes, drag to the edge.',
    },
    { id: 'sort', question: 'dup', answer: 'dup' },
  ]);
  it('searches all words and builds anchors', () => {
    expect(faq.search('sort header').map((e) => e.id)).toEqual(['sort']);
    expect(faq.anchor('pin')).toBe('#faq-pin');
    expect(faq.get('none')).toBeUndefined();
  });
  it('detects duplicate ids', () => {
    expect(faq.duplicateIds()).toEqual(['sort']);
  });
});
