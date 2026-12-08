import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/grid/GRID-A{02-F06,04-F09,04-F10,09-F14,10-F09,10-F16,10-F21,19-F04,19-F13,23-F08}.ts',
);
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 20));

async function render(id: string): Promise<HTMLElement> {
  const load = modules[`../examples/grid/${id}.ts`];
  if (!load) throw new Error(`missing ${id}`);
  const target = document.body.appendChild(document.createElement('div'));
  (await load()).default.render(target, {});
  await flush();
  return target;
}
const click = async (root: HTMLElement, name: string) => {
  [...root.querySelectorAll('button')]
    .find((b) => (b.getAttribute('aria-label') ?? b.textContent) === name)
    ?.click();
  await flush();
};

describe('Grid examples for app migration', () => {
  afterEach(() => document.body.replaceChildren());

  it.each([
    ['GRID-A02-F06', undefined, 'Save'],
    ['GRID-A04-F09', 'Sort by name', '"direction":"asc"'],
    ['GRID-A04-F10', undefined, '"quick":""'],
    ['GRID-A09-F14', 'Oldest first', '"columnId":"age"'],
    ['GRID-A10-F09', undefined, 'Show female'],
    ['GRID-A10-F16', undefined, '500 rows'],
    ['GRID-A10-F21', 'Apply filter', '"type":"set"'],
    ['GRID-A19-F04', 'Next page', 'Page 2 of 20'],
    ['GRID-A19-F13', 'Next page', 'Rows 26–50 of 500'],
    ['GRID-A23-F08', 'Sort by name', 'Sorted by Name, ascending'],
  ])('%s renders a real grid and works', async (id, button, text) => {
    const root = await render(id);
    expect(root.querySelector('[role=grid]')).not.toBeNull();
    if (button) await click(root, button);
    // React roots commit on their own schedule, later than 20ms on a busy runner.
    await vi.waitFor(() => expect(root.textContent).toContain(text), {
      timeout: 5000,
    });
  });
});
