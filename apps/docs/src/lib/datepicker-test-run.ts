import type { Example } from './examples.js';

HTMLElement.prototype.attachInternals = function () {
  return {
    setFormValue: () => undefined,
    setValidity: () => undefined,
    checkValidity: () => true,
    reportValidity: () => true,
  } as unknown as ElementInternals;
};
const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));

export async function run(id: string, label: string): Promise<string> {
  const module = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
  await wait();
  [...target.querySelectorAll<HTMLElement>('war-button')]
    .find((b) => b.textContent === label)!
    .click();
  await wait();
  return target.querySelector('[aria-label="Event log"]')!.textContent!;
}
