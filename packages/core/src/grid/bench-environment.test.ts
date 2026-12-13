import { describe, expect, it } from 'vitest';
import { collectEnvironment } from './bench-environment.js';

describe('collectEnvironment', () => {
  it('marks provenance and never throws', () => {
    const env = collectEnvironment({
      cores: () => 8,
      memory: () => undefined,
      bad: () => {
        throw new Error('x');
      },
    });
    expect(env.cores).toEqual({ value: 8, provenance: 'detected' });
    expect(env.memory?.provenance).toBe('unavailable');
    expect(env.bad?.provenance).toBe('unavailable');
  });
  it('marks overrides as user-entered', () => {
    expect(collectEnvironment({ cores: () => 8 }, { cores: 4 }).cores).toEqual({
      value: 4,
      provenance: 'user-entered',
    });
  });
});
