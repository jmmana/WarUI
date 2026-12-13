import { describe, expect, it } from 'vitest';
import { createLocalLlmAdapter } from './local-llm-adapter.js';

describe('createLocalLlmAdapter', () => {
  const engine = {
    load: (_m: string, p: (n: number) => void) => {
      p(1);
      return Promise.resolve();
    },
    generate: (s: string) => Promise.resolve(`echo:${s}`),
  };
  it('refuses before explicit load', async () => {
    const a = createLocalLlmAdapter({ model: 'm', engine });
    await expect(a.complete('x')).rejects.toThrow();
  });
  it('loads on demand and reports progress', async () => {
    const seen: number[] = [];
    const a = createLocalLlmAdapter({
      model: 'm',
      engine,
      onProgress: (p) => seen.push(p),
    });
    await a.load();
    expect(await a.complete('hi')).toBe('echo:hi');
    expect(seen).toEqual([1]);
    expect(a.name).toBe('local:m');
  });
});
