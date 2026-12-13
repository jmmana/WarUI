import { describe, expect, it } from 'vitest';
import { collectGridBenchEnvironment } from './bench-environment.js';

describe('collectEnvironment', () => {
  it('marks provenance and never throws', () => {
    const env = collectGridBenchEnvironment({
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
    expect(
      collectGridBenchEnvironment({ cores: () => 8 }, { cores: 4 }).cores,
    ).toEqual({
      value: 4,
      provenance: 'user-entered',
    });
  });
});
