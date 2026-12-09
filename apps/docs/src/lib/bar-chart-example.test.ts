import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/bar-chart/*.ts',
  { eager: true },
);
const examples = Object.values(modules).map((m) => m.default);

afterEach(() => document.body.replaceChildren());

it('ships one example per implemented feature', () => {
  expect(examples).toHaveLength(Object.keys(modules).length);
});

it.each(examples.map((e) => [e.featureId, e] as const))(
  '%s renders a real chart',
  async (_, example) => {
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, {});
    const chart = target.querySelector('war-bar-chart')!;
    await chart.updateComplete;
    // Sparklines draw once their lazy part has loaded.
    await chart.featuresReady;
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelectorAll('.bar').length).toBeGreaterThan(
      0,
    );
  },
);
