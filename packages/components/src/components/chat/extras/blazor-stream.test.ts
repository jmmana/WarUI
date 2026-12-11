import { describe, expect, test } from 'vitest';
import { createFrameBatcher } from '../chat-core.js';

describe('Blazor streaming helper, browser side (CHAT-A13-F05)', () => {
  test('a burst of interop deltas reaches the chat as one append per frame', () => {
    const calls: string[] = [];
    let frame: (() => void) | undefined;
    const batcher = createFrameBatcher((_, text) => calls.push(text), (run) => (frame = run));
    for (let i = 0; i < 100; i += 1) batcher.push('m1', 'ab');
    expect(calls).toHaveLength(0);
    frame!();
    expect(calls).toEqual(['ab'.repeat(100)]);
    batcher.push('m1', 'c');
    frame!();
    expect(calls).toHaveLength(2);
  });
});
