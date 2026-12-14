import { describe, expect, it } from 'vitest';
import { gridGenerateAiTheme } from './theme-ai-generator.js';

describe('ai theme generator', () => {
  it('sends nothing until enabled', async () => {
    let calls = 0;
    const r = await gridGenerateAiTheme(
      'x',
      { enabled: false },
      () => {
        calls += 1;
        return Promise.resolve({});
      },
      () => 21,
    );
    expect(calls).toBe(0);
    expect(r.requested).toBe(false);
  });
  it('validates tokens and contrast', async () => {
    const r = await gridGenerateAiTheme(
      'x',
      { enabled: true },
      () =>
        Promise.resolve({
          '--war-color-text': 'a',
          '--war-color-surface': 'b',
        }),
      () => 2,
    );
    expect(r.missing).toEqual([
      '--war-color-accent',
      '--war-grid-border-color',
    ]);
    expect(r.issues).toHaveLength(1);
  });
});
