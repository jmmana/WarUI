import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  [
    '../examples/split-button/*.ts',
    '!../examples/split-button/SPLIT-A08-F03.ts',
  ],
  { eager: true },
);

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it('renders every WarSplitButton example with the real element', async () => {
  window.print = () => {};
  window.confirm = () => true;
  const all = Object.values(modules);
  expect(all.length).toBeGreaterThan(0);
  // Demo actions take up to 1.5 s. Left pending, they dispatch events after
  // the environment is torn down and fail the run with an unhandled rejection.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  for (const { default: example } of all) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, { theme: 'dark' });
    const split = target.querySelector('war-split-button, [data-demo]');
    expect(split, example.featureId).toBeTruthy();
    for (const button of target.querySelectorAll('button')) button.click();
    await vi.advanceTimersByTimeAsync(2000);
    target.remove();
  }
});

it('SPLIT-A08-F09 applies provider defaults, keeps own props and honours nesting', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  await modules['../examples/split-button/SPLIT-A08-F09.ts']!.default.render(
    target,
    {},
  );
  const buttons = [
    ...target.querySelectorAll<HTMLElement & Record<string, string>>(
      'war-split-button',
    ),
  ];
  const by = (label: string) =>
    buttons.find((b) => b.getAttribute('label') === label)!;
  expect(by('Inherits')!['controlSize']).toBe('sm');
  expect(by('Own size')!['controlSize']).toBe('xl');
  expect(by('Nested provider')!['controlSize']).toBe('lg');
  const click = (text: string) =>
    [...target.querySelectorAll('button')]
      .find((b) => b.textContent === text)!
      .click();
  click('Outer provider: ghost / xs');
  expect(by('Inherits')!['controlSize']).toBe('xs');
  expect(by('Inherits')!['appearance']).toBe('ghost');
  expect(by('Own size')!['controlSize']).toBe('xl');
  expect(by('Nested provider')!['appearance']).toBe('soft');
});
