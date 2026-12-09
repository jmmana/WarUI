import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  ['../examples/tour/*.ts', '!../examples/tour/TOUR-A10-F03.ts'],
  { eager: true },
);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

it('runs every WarTour example and its actions with the real element', async () => {
  const errors: string[] = [];
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      await example.render(target, { theme: 'dark' });
      expect(
        target.querySelector('war-tour, [data-app]'),
        example.featureId,
      ).toBeTruthy();
      for (const button of target.querySelectorAll('button')) button.click();
      await new Promise((done) => setTimeout(done, 5));
    } catch (error) {
      errors.push(`${example.featureId}: ${String(error)}`);
    }
    target.remove();
  }
  expect(errors).toEqual([]);
}, 120_000);

const clickAndRead = async (id: string, label: string) => {
  const target = document.body.appendChild(document.createElement('div'));
  await modules[`../examples/tour/${id}.ts`]!.default.render(target, {});
  const tour = target.querySelector('war-tour')!;
  await tour.updateComplete;
  [...target.querySelectorAll('button')]
    .find((b) => b.textContent === label)!
    .click();
  await new Promise((done) => setTimeout(done, 20));
  return { tour, text: target.querySelector('[data-log]')?.textContent ?? '' };
};

it('TOUR-A08-F12 exports the tokens as CSS and keeps the nonce', async () => {
  const exported = await clickAndRead('TOUR-A08-F12', 'Export tokens');
  expect(exported.tour.nonce).toBe('abc123');
  expect(exported.text).toMatch(/\d+ lines: .*--war/s);
  const policy = await clickAndRead('TOUR-A08-F12', 'Style policy');
  expect(policy.text).toContain('0 style tags');
  expect(policy.text).toContain('nonce abc123');
});

it('TOUR-A11-F12 reports local diagnostics and usage counts', async () => {
  const result = await clickAndRead('TOUR-A11-F12', 'Diagnostics');
  expect(result.text).toContain('"renders"');
  expect(result.text).toContain('"withinBudget"');
  expect(result.text).toContain('stats {');
});
