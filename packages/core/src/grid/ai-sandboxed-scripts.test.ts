import { describe, expect, it } from 'vitest';
import { isScriptUrlAllowed, runAiScript } from './ai-sandboxed-scripts.js';

const policy = {
  enabled: true,
  allowedOrigins: ['https://api.test'],
  timeout: 50,
};
const fetcher = () => Promise.resolve([1]);
describe('ai scripts', () => {
  it('limits origins', () => {
    expect(isScriptUrlAllowed('https://api.test/x', policy)).toBe(true);
    expect(isScriptUrlAllowed('https://evil.test/x', policy)).toBe(false);
    expect(isScriptUrlAllowed('nope', policy)).toBe(false);
  });
  it('needs approval', async () => {
    expect(
      await runAiScript(() => Promise.resolve(1), policy, false, fetcher),
    ).toEqual({ ok: false, error: 'not approved' });
  });
  it('runs and blocks other origins', async () => {
    expect(
      await runAiScript(
        (c) => c.fetch('https://api.test/a'),
        policy,
        true,
        fetcher,
      ),
    ).toEqual({ ok: true, value: [1] });
    const r = await runAiScript(
      (c) => c.fetch('https://evil.test'),
      policy,
      true,
      fetcher,
    );
    expect(r.ok).toBe(false);
  });
  it('times out', async () => {
    const r = await runAiScript(
      () => new Promise(() => undefined),
      policy,
      true,
      fetcher,
    );
    expect(r).toEqual({ ok: false, error: 'timeout' });
  });
});
