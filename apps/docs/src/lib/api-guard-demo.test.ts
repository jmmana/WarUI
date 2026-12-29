import { afterEach, expect, it } from 'vitest';
import { releaseGuard } from '../../../../scripts/api-surface/compare.mjs';
import example from '../examples/image-editor/IMAG-A29-F27.js';
import { createSimulation } from './api-guard-demo.js';

afterEach(() => document.body.replaceChildren());

it.each([
  ['none', 'patch'],
  ['optional', 'minor'],
  ['remove', 'major'],
  ['narrow', 'major'],
  ['rename', 'major'],
] as const)('the %s change needs a %s bump', (scenario, bump) => {
  const { previous, current } = createSimulation(scenario);
  expect(releaseGuard(previous, current, 'patch').requiredBump).toBe(bump);
});

it('runs the guard from its controls', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  await example.render(target, {});
  const report = target.querySelector('[data-role="report"]')!;
  expect(report.textContent).toContain('Guard passed: 0 differences');
  const [change, bump] = target.querySelectorAll('select');
  change!.value = 'remove';
  bump!.value = 'minor';
  target.querySelector('button')!.click();
  expect(report.textContent).toContain('Guard failed');
  expect(report.textContent).toContain('(blocks the release)');
});
