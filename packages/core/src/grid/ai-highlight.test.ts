import { describe, expect, it } from 'vitest';
import { createAiHighlights } from './ai-highlight.js';

describe('createAiHighlights', () => {
  it('highlights changed cells and expires them', () => {
    let t = 0;
    const h = createAiHighlights({ duration: 100 }, () => t);
    h.mark('1', 'a', 'changed');
    expect(h.get('1', 'a')).toBe('changed');
    t = 200;
    expect(h.get('1', 'a')).toBeUndefined();
  });
  it('highlights reads only when enabled', () => {
    const off = createAiHighlights();
    off.mark('1', 'a', 'read');
    expect(off.get('1', 'a')).toBeUndefined();
    const on = createAiHighlights({ read: true });
    on.mark('1', 'a', 'read');
    expect(on.get('1', 'a')).toBe('read');
    on.clear();
    expect(on.get('1', 'a')).toBeUndefined();
  });
});
