// @vitest-environment node
import { describe, expect, test } from 'vitest';

describe('server rendering safety (CHAT-A13-F06)', () => {
  test('the chat extras import in Node without window or document', async () => {
    expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined');
    const mod = await import('./transcript.js');
    expect(typeof mod.WarChatReadonlyTranscript).toBe('function');
    await import('./snapshot.js');
    await import('./smoothing.js');
    await import('./blocks.js');
    expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined');
  });
});
