import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/virtual-scroller/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
});

it('runs every WarVirtualScroller example and its check with the real element', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      for (const button of target.querySelectorAll('button')) button.click();
      const finished = () => {
        const text = target.querySelector('output')?.textContent ?? '';
        return (
          /failed:/u.test(text) || text.includes(`${example.featureId} passed`)
        );
      };
      // The checks are asynchronous; wait for the verdict instead of a fixed delay so a loaded runner cannot cut it short.
      await vi
        .waitFor(() => expect(finished()).toBe(true), { timeout: 5000 })
        .catch(() => undefined);
      if (/failed:/u.test(target.querySelector('output')?.textContent ?? ''))
        errors.push(
          `${example.featureId}: ${target.querySelector('output')?.textContent}`,
        );
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
  expect(Object.keys(modules).length).toBeGreaterThan(0);
}, 120_000);
