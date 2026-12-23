// MULT-A15: the examples show the controls the issue asks for and react to them.
import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/multi-select/MULT-A15-F{01,02,04,08,18,19,21}.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

async function render(feature: string): Promise<HTMLElement> {
  const example = modules[`../examples/multi-select/MULT-A15-${feature}.ts`]!.default;
  const target = document.body.appendChild(document.createElement('div'));
  await example.render(target, { theme: 'light' });
  return target;
}

const names = (target: HTMLElement) =>
  [...target.querySelectorAll('button, select, input')].map(
    (element) => element.closest('label')?.textContent?.trim() || element.textContent?.trim(),
  );

it.each([
  ['F01', ['name', 'preselection', 'Submit']],
  ['F02', ['submitFormat', 'submitDelimiter', 'Submit']],
  ['F04', ['minSelected', 'maxSelected', 'maxBehavior']],
  ['F08', ['Native reset', 'reset()', 'Save as new baseline']],
  ['F18', ['pattern', 'allowOrphans', 'Submit']],
  ['F19', ['form attribute', 'Submit', 'Reset']],
])('%s has the controls of the issue', async (feature, expected) => {
  const found = names(await render(feature)).join('|');
  for (const name of expected) expect(found).toContain(name);
});

it('F21 runs a real useForm: setValue and reset drive the chips', async () => {
  const target = await render('F21');
  const field = () => target.querySelector('war-multi-select') as HTMLElement & { value: string[] };
  await vi.waitFor(() => expect(field().value).toEqual(['js']));
  const press = (text: string) =>
    [...target.querySelectorAll('button')].find((b) => b.textContent === text)!.click();
  press('setValue');
  await vi.waitFor(() => expect(field().value).toEqual(['ts', 'go']));
  press('reset');
  await vi.waitFor(() => expect(field().value).toEqual(['js']));
});
