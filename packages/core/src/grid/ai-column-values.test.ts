import { describe, expect, it } from 'vitest';
import { buildAiColumnBatches, generateAiColumn } from './ai-column-values.js';

const rows = [1, 2, 3].map((n) => ({
  id: String(n),
  name: `n${n}`,
  secret: 's',
}));
describe('ai column values', () => {
  it('sends only configured fields in batches', () => {
    const b = buildAiColumnBatches(rows, {
      prompt: 'p',
      fields: ['name'],
      batchSize: 2,
    });
    expect(b).toHaveLength(2);
    expect(b[0]?.rows[0]).toEqual({ id: '1', name: 'n1' });
  });
  it('is cancellable', async () => {
    const b = buildAiColumnBatches(rows, {
      prompt: 'p',
      fields: ['name'],
      batchSize: 1,
    });
    const signal = { aborted: false };
    const res = await generateAiColumn(
      b,
      (r) => {
        signal.aborted = true;
        return Promise.resolve({ [String(r[0]?.id)]: 'x' });
      },
      signal,
    );
    expect(res).toEqual({ '1': 'x' });
  });
});
