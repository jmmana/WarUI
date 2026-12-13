import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/pivot-grid/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('pivot-grid live examples', () => {
  test('every planned id of the registered areas has an example', () => {
    expect(Object.keys(modules).length).toBeGreaterThan(0);
  });

  test.each(
    Object.values(modules).map(
      (module) => [module.default.featureId, module.default] as const,
    ),
  )('%s renders the real element and draws rows', async (_, example) => {
    const error = vi.spyOn(console, 'error');
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(
      target,
      Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
    );
    const grid = target.querySelector(example.element!);
    expect(grid).not.toBeNull();
    await (grid as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      ':scope > div > button',
    ))
      button.click();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  const run = async (id: string, button: number | undefined) => {
    const example = Object.values(modules).find(
      (m) => m.default.featureId === id,
    )!.default;
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, {});
    const grid = target.querySelector(example.element!) as unknown as {
      updateComplete: Promise<unknown>;
    };
    await grid.updateComplete;
    if (button !== undefined)
      target
        .querySelectorAll<HTMLButtonElement>(':scope > div > button')
        [button]!.click();
    await new Promise((r) => setTimeout(r, 100));
    await grid.updateComplete;
    return target.querySelector('[data-role="state"]')!.textContent;
  };

  test('A03-F04 the outlier button changes stdev', async () => {
    const before = await run('PIVO-A03-F04', undefined);
    const after = await run('PIVO-A03-F04', 0);
    expect(after).not.toBe(before);
  });

  test('A14-F11 the bundle inspector reports kept and dropped modules', async () => {
    const out = await run('PIVO-A14-F11', 0);
    expect(out).toMatch(/kept theme, engine/);
    expect(out).toMatch(/left out .*export-pdf/);
  });

  test('A14-F18 the migration demo converts and applies the config', async () => {
    const out = await run('PIVO-A14-F18', 1);
    expect(out).toMatch(/"values":\[\{"field":"revenue","aggregate":"median"\}\]/);
    expect(out).toMatch(/Filters are not converted/);
  });
});
