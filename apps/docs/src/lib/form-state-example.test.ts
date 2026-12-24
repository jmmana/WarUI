/** The FORM-A03 examples of state and submit, driven as a reader would. */
import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/form/FORM-A03-*.ts',
  { eager: true },
);
const examples = new Map<string, Example>(
  Object.values(modules).map((m) => [m.default.featureId, m.default] as const),
);

const wait = () => new Promise((resolve) => setTimeout(resolve, 10));

const render = async (
  id: string,
  values: Record<string, string | boolean | number> = {},
) => {
  const target = document.body.appendChild(document.createElement('div'));
  await examples.get(id)!.render(target, values);
  await target.querySelector('war-form')!.getState();
  await wait();
  return target;
};

const type = async (target: HTMLElement, name: string, value: string) => {
  const input = target.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await wait();
};

const getError = (target: HTMLElement, path: string) =>
  target.querySelector('war-form')!.getFieldState(path).error;

afterEach(() => (document.body.innerHTML = ''));

describe('FORM-A03 state examples', () => {
  it('F21 asks for the VAT number of a business only', async () => {
    const target = await render('FORM-A03-F21');
    const form = target.querySelector('war-form')!;
    const pick = async (value: string) => {
      const radio = target.querySelector<HTMLInputElement>(
        `[value="${value}"]`,
      )!;
      radio.click();
      await wait();
    };
    expect(form.getFieldState('vat').activeRules).toEqual([]);
    await pick('business');
    expect(form.getFieldState('vat').activeRules).toEqual([
      'required',
      'pattern',
    ]);
    form.querySelector('form')!.requestSubmit();
    await wait();
    expect(getError(target, 'vat')).toBeTruthy();
    await pick('personal');
    await wait();
    expect(getError(target, 'vat')).toBeUndefined();
  });

  it('F22 shows the steps and stops an invalid submit', async () => {
    const target = await render('FORM-A03-F22');
    const form = target.querySelector('war-form')!;
    form.querySelector<HTMLButtonElement>('[type="submit"]')!.click();
    await wait();
    await wait();
    const steps = target.querySelector('[data-steps]')!.textContent;
    expect(steps).toContain('flush');
    expect(steps).toContain('decision: invalid');
    expect(form.submitting).toBe(false);
  });

  it('F23 lists the problems and drops the fixed one', async () => {
    const target = await render('FORM-A03-F23', { warnings: true });
    const form = target.querySelector('war-form')!;
    form.querySelector<HTMLButtonElement>('[type="submit"]')!.click();
    await wait();
    await wait();
    const paths = () => form.summary!.map((item) => item.path);
    expect(paths()).toEqual(['first-name', 'email', 'city', 'nickname']);
    await type(target, 'city', 'Cali');
    await wait();
    expect(paths()).not.toContain('city');
  });

  it('F24 logs the changes of state it was asked for', async () => {
    const target = await render('FORM-A03-F24', { log: true, selector: true });
    await type(target, 'email', 'x');
    await wait();
    const log = target.querySelector('[data-log]')!.textContent;
    expect(log).toContain('valid true -> false');
    expect(log).toContain('email: ');
  });

  it('F25 moves to step 2 once step 1 is valid', async () => {
    const target = await render('FORM-A03-F25', { skip: true });
    const next = [...target.querySelectorAll('button')].find(
      (button) => button.textContent === 'Next',
    )!;
    const result = () => target.querySelector('[data-result]')!.textContent;
    next.click();
    await wait();
    await wait();
    expect(result()).toContain('"valid":false');
    await type(target, 'user', 'ana');
    await type(target, 'email', 'ana@example.com');
    next.click();
    await wait();
    await wait();
    expect(result()).toContain('"valid":true');
    expect(target.querySelectorAll('fieldset')[1]!.hidden).toBe(false);
  });

  it('F26 puts the answer of the server on its fields', async () => {
    const target = await render('FORM-A03-F26');
    const form = target.querySelector('war-form')!;
    form.querySelector<HTMLButtonElement>('[type="submit"]')!.click();
    await new Promise((done) => setTimeout(done, 300));
    expect(form.getErrors()['email']).toEqual([
      'This email is already registered.',
    ]);
    await type(target, 'email', 'bo@example.com');
    expect(form.getErrors()['email']).toBeUndefined();
  });

  it('F27 keeps the error of a guest with its row', async () => {
    const target = await render('FORM-A03-F27');
    const form = target.querySelector('war-form')!;
    await type(target, 'guests[1].email', 'ana@example.com');
    await wait();
    expect(form.getErrors()['guests[1].email']![0]).toContain('Guest 2');
    target
      .querySelector<HTMLButtonElement>('[aria-label="Move guest 2 up"]')!
      .click();
    await wait();
    await wait();
    expect(Object.keys(form.getErrors())).toHaveLength(1);
    target.querySelector<HTMLButtonElement>('[data-add]')!.click();
    await wait();
    expect(form.querySelectorAll('[data-rows] input')).toHaveLength(3);
  });
});
