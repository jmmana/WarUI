import { describe, expect, it, vi } from 'vitest';
import { normalizeAiUsage, submitAiFeedback } from './ai-feedback-usage.js';

describe('ai feedback and usage', () => {
  it('computes total', () => {
    expect(normalizeAiUsage({ input: 10, output: 5 }).total).toBe(15);
    expect(normalizeAiUsage({ input: 1, output: 1, total: 9 }).total).toBe(9);
  });
  it('sends nothing without a handler', async () => {
    expect(
      await submitAiFeedback({ messageId: 'm', commandIds: [], rating: 'up' }),
    ).toBe(false);
  });
  it('sends ids only', async () => {
    const h = vi.fn();
    await submitAiFeedback(
      {
        messageId: 'm',
        commandIds: ['c'],
        rating: 'down',
        extra: 'secret',
      } as never,
      h,
    );
    expect(h).toHaveBeenCalledWith({
      messageId: 'm',
      commandIds: ['c'],
      rating: 'down',
    });
  });
});
