import { afterEach, describe, expect, test } from 'vitest';
import { pieExamples } from './pie-chart-demos.js';

afterEach(() => document.body.replaceChildren());

async function open(id: string, values: Record<string, string | boolean> = {}) {
  const example = pieExamples[id]!;
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import type { Example } from './examples.js';
import { pieExamples } from './pie-chart-demos.js';
import { sunburstExamples } from './sunburst-demos.js';
import { treemapExamples } from './treemap-demos.js';

afterEach(() => document.body.replaceChildren());

let pieExamples_: Record<string, Example> = pieExamples;
async function open(id: string, values: Record<string, string | boolean> = {}) {
  const example = pieExamples_[id]!;
  const target = document.body.appendChild(document.createElement('div'));
  const defaults = Object.fromEntries(
    example.controls.map((c) => [c.name, c.default!]),
  );
  await example.render(target, { ...defaults, ...values });
  const chart = target.querySelector('war-pie-chart') as HTMLElement & {
  const chart = target.querySelector(example.element!) as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await chart.updateComplete;
  const buttons = (label: string) =>
    [...target.querySelectorAll('button')].find((b) =>
      b.textContent!.startsWith(label),
    )!;
  const panel = (label: string) =>
    target.querySelector<HTMLOutputElement>(`output[aria-label="${label}"]`)!;
  return { chart, target, buttons, panel };
}

describe('shared chart examples on the pie chart', () => {
describe.each([
  ['pie', pieExamples],
  ['sunburst', sunburstExamples],
  ['treemap', treemapExamples],
])('shared chart examples on the %s chart', (_name, examples) => {
  beforeEach(() => {
    pieExamples_ = examples;
  });
  test('A08-F12 exports every token as text', async () => {
    const { buttons, panel } = await open('A08-F12');
    buttons('Export tokens').click();
    expect(panel('Tokens').textContent).toContain('--war-color-primary:');
    expect(panel('Tokens').textContent).toContain('--war-chart-color-12:');
  });
  test('A09-F12 applies the writing mode and line height', async () => {
    const { chart } = await open('A09-F12', {
      mode: 'vertical-lr',
      line: '2.2',
    });
    expect(chart.getAttribute('writing-mode')).toBe('vertical-lr');
    expect(chart.style.getPropertyValue('--war-chart-line-height')).toBe('2.2');
  });
  test.each(['A10-F02', 'A10-F03', 'A10-F04', 'A10-F05'])(
    '%s keeps host state in step with the element',
    async (id) => {
      const { chart, buttons, panel } = await open(id);
      const state = () =>
        panel(`${pieExamples[id]!.expectedBehavior.split(':')[0]} state`);
        panel(`${pieExamples_[id]!.expectedBehavior.split(':')[0]} state`);
      buttons('Host sets the first two').click();
      await chart.updateComplete;
      expect(JSON.parse(state().textContent!).selected).toHaveLength(2);
      expect(
        (chart as unknown as { selected: string[] }).selected,
      ).toHaveLength(2);
      buttons('Host clears').click();
      expect(JSON.parse(state().textContent!).selected).toEqual([]);
    },
  );
  test('A10-F02 uncontrolled mode leaves the element alone', async () => {
    const { chart, buttons } = await open('A10-F02', { controlled: false });
    buttons('Host sets the first two').click();
    expect((chart as unknown as { selected: string[] }).selected).toHaveLength(
      0,
    );
  });
  test('A10-F07 static first view and live chart show the same text', async () => {
    const { panel } = await open('A10-F07', { locale: 'de' });
    await new Promise((r) => setTimeout(r, 50));
    expect(panel('Comparison').textContent).toMatch(/match: true/);
  });
  test('A10-F12 helper drives the chart and logs the call', async () => {
    const { buttons, panel, target } = await open('A10-F12');
    await new Promise((r) => setTimeout(r, 50));
    buttons('interact: select').click();
    await new Promise((r) => setTimeout(r, 50));
    expect(JSON.parse(panel('State').textContent!).selected).toHaveLength(1);
    expect(target.textContent).toContain('react: interact(select)');
  });
  test('A11-F06 shows what is loaded', async () => {
    const { chart, panel } = await open('A11-F06', { lazy: true });
    expect(panel('Loaded features').textContent).toBe('[]');
    await (
      chart as unknown as { loadFeature(): Promise<unknown> }
    ).loadFeature();
    expect(
      (chart as unknown as { loadedFeatures: string[] }).loadedFeatures,
    ).toEqual(['export']);
  });
});
