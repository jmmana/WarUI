import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';

HTMLElement.prototype.attachInternals = function () {
  const internals = {
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    setFormValue: () => undefined,
    setValidity: () => undefined,
    checkValidity: () => true,
    reportValidity: () => true,
  };
  return internals as unknown as ElementInternals;
};

const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

/** Renders a date-time-picker example and returns helpers to drive and read it. */
export async function openExample(
  id: string,
  folder: 'date-time-picker' | 'time-picker' = 'date-time-picker',
) {
  const module = (await import(`../examples/${folder}/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  const root = el.shadowRoot!;
  const settle = async () => {
    await el.updateComplete;
    await wait();
    await el.updateComplete;
  };
  await settle();
  const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const button = async (label: string) => {
    [...target.querySelectorAll<HTMLElement>('war-button')]
      .find((b) => b.textContent === label)!
      .click();
    await settle();
  };
  const note = (label: string) =>
    [...target.querySelectorAll('p')]
      .map((p) => p.textContent ?? '')
      .find((t) => t.startsWith(`${label}:`)) ?? '';
  const log = () =>
    target.querySelector('[aria-label="Event log"]')!.textContent ?? '';
  const input = () => ($('input[part=input]') as HTMLInputElement).value;
  const type = async (value: string) => {
    const field = $('input[part=input]') as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new FocusEvent('blur'));
    await settle();
  };
  return { el, root, target, settle, $, all, button, note, log, input, type };
}
export type Example_ = Awaited<ReturnType<typeof openExample>>;

export function resetDom(): void {
  document.body.innerHTML = '';
}
