// @vitest-environment node
import { expect, it } from 'vitest';

it('SKEL-A08-F06: imports in Node.js without window or document and registers safely', async () => {
  expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined');
  expect(typeof (globalThis as { document?: unknown }).document).toBe('undefined');
  const { WarSkeleton, registerWarSkeleton } = await import('./exports.js');
  expect(typeof WarSkeleton).toBe('function');
  expect(() => registerWarSkeleton('acme-ssr-skeleton')).not.toThrow();
  expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined');
});
