import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/candlestick-chart/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('candlestick-chart live examples', () => {
  test.each(
    Object.values(modules).map(
      (module) => [module.default.featureId, module.default] as const,
    ),
  )('%s renders the real element', async (_, example) => {
    const error = vi.spyOn(console, 'error');
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(
      target,
      Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
    );
    expect(target.querySelector(example.element!)).not.toBeNull();
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      ':scope > div > button',
    ))
      button.click();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

describe('candlestick-chart integration examples', () => {
  const run = async (id: string) => {
    const target = document.body.appendChild(document.createElement('div'));
    const example = (
      modules[`../examples/candlestick-chart/${id}.ts`] as { default: Example }
    ).default;
    await example.render(
      target,
      Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
    );
    return target;
  };
  const click = (target: HTMLElement, label: string) =>
    [...target.querySelectorAll('button')]
      .find((b) => b.textContent === label)!
      .click();
  const settle = () => new Promise((done) => setTimeout(done, 40));

  test('CAND-A10-F09 hydrates server markup', async () => {
    const target = await run('CAND-A10-F09');
    await settle();
    expect(target.textContent).toContain('hydrated: true');
    expect(target.textContent).toContain('static drawing present: false');
  });

  test('CAND-A10-F12 uses the test kit', async () => {
    const target = await run('CAND-A10-F12');
    click(target, 'clickCandle(first)');
    await settle();
    expect(target.textContent).toContain('item-click: 2025');
  });

  test('CAND-A11-F05 counts incremental updates', async () => {
    const target = await run('CAND-A11-F05');
    click(target, 'Tick (change last candle)');
    await settle();
    expect(target.textContent).toMatch(/"incremental":2/);
  });

  test('CAND-A11-F09 loads the shapes module', async () => {
    const target = await run('CAND-A11-F09');
    click(target, 'Switch to renko');
    await settle();
    expect(target.textContent).toContain('shapes');
  });

  test('CAND-A11-F03 chooses the canvas for many candles', async () => {
    const target = await run('CAND-A11-F03');
    await settle();
    expect(target.textContent).toContain('used: canvas');
  });
});
