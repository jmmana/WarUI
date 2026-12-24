import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';
import testIds from '../examples/data-view/DATA-A14-F08.js';

async function make(
  example: Example,
  values: Record<string, string | number | boolean> = {},
): Promise<HTMLElement> {
  const target = document.createElement('div');
  document.body.append(target);
  const defaults = Object.fromEntries(
    example.controls.map((control) => [control.name, control.default]),
  );
  await example.render(target, { ...defaults, ...values });
  return target;
}

const find = (target: HTMLElement, selector: string): HTMLElement | null =>
  target
    .querySelector('war-data-view')!
    .shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => {
  document.body.replaceChildren();
});

describe('data-view developer experience examples', () => {
  it('F08 labels the test IDs and copies a selector', async () => {
    const target = await make(testIds);
    await vi.waitFor(() =>
      expect(find(target, '[data-testid="wdv-row-3"]')).not.toBeNull(),
    );
    await vi.waitFor(() => expect(target.textContent).toContain('wdv-row-3'));
    find(target, '[data-testid="wdv-row-3"]')!.click();
    expect(target.querySelector('output')!.textContent).toBe(
      'Copied [data-testid="wdv-row-3"]',
    );
  });

  it('F08 follows the prefix and the switch', async () => {
    const target = await make(testIds, { prefix: 'orders' });
    await vi.waitFor(() =>
      expect(find(target, '[data-testid="orders-row-3"]')).not.toBeNull(),
    );
    const off = await make(testIds, { testIds: false });
    await vi.waitFor(() =>
      expect(find(off, '[data-war-row]')).not.toBeNull(),
    );
    expect(find(off, '[data-testid]')).toBeNull();
  });
});
