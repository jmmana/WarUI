import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/scatter-chart/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('scatter-chart live examples', () => {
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
  }, 120000);
});

describe('scatter-chart strict policy and writing mode examples', () => {
  const run = async (id: string, values: Record<string, unknown> = {}) => {
    const target = document.body.appendChild(document.createElement('div'));
    const example = (
      modules[`../examples/scatter-chart/${id}.ts`] as { default: Example }
    ).default;
    await example.render(target, {
      ...Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
      ...values,
    });
    const chart = target.querySelector('war-scatter-chart') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await chart.updateComplete;
    return { target, chart };
  };
  const click = (target: HTMLElement, label: string) =>
    [...target.querySelectorAll('button')]
      .find((b) => b.textContent === label)!
      .click();

  test('SCAT-A08-F12 exports tokens and reports the style policy', async () => {
    const { target } = await run('SCAT-A08-F12');
    click(target, 'Export tokens');
    await vi.dynamicImportSettled();
    expect(target.textContent).toMatch(/\d+ lines/);
    expect(target.textContent).toContain('--war');
    click(target, 'Style policy');
    expect(target.textContent).toContain('0 style tags');
    expect(target.textContent).toContain('nonce abc123');
  });

  test('SCAT-A09-F12 applies the writing mode', async () => {
    const { chart } = await run('SCAT-A09-F12', {
      mode: 'vertical-lr',
      height: '2.4',
    });
    expect(chart.shadowRoot!.querySelector('table')!.style.writingMode).toBe(
      'vertical-lr',
    );
    expect(chart.style.lineHeight).toBe('2.4');
    expect(chart.shadowRoot!.querySelector('.vertical-title')).not.toBeNull();
  });

  test('SCAT-A10-F07 upgrades server markup with JSON data', async () => {
    const { target } = await run('SCAT-A10-F07');
    await new Promise((done) => setTimeout(done, 30));
    expect(target.textContent).toContain('4 points');
  });

  test('SCAT-A10-F12 uses the test kit', async () => {
    const { target } = await run('SCAT-A10-F12');
    click(target, 'pointKeys()');
    expect(target.textContent).toContain('Ada');
    click(target, "clickPoint('Ada')");
    await new Promise((done) => setTimeout(done, 30));
    expect(target.textContent).toContain('item-click: Ada');
  });
});
