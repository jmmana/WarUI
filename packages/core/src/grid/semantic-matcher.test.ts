import { describe, expect, it } from 'vitest';
import { semanticGridSearch } from './semantic-matcher.js';

describe('semantic matcher', () => {
  const rows = ['car', 'automobile', 'banana'];
  it('ranks by score above the minimum', async () => {
    const score = (r: string) =>
      Promise.resolve(r === 'banana' ? 0.1 : r === 'car' ? 0.9 : 0.95);
    expect(
      await semanticGridSearch(rows, 'vehicle', { score, text: (r) => r }),
    ).toEqual(['automobile', 'car']);
  });
  it('falls back to text search on error', async () => {
    const errors: unknown[] = [];
    const out = await semanticGridSearch(rows, 'ban', {
      score: () => Promise.reject(new Error('down')),
      text: (r) => r,
      onSemanticSearchError: (e) => errors.push(e),
    });
    expect(out).toEqual(['banana']);
    expect(errors).toHaveLength(1);
  });
});
