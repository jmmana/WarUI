/** The FORM-A05 examples of how messages show, driven as a reader would. */
import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/form/FORM-A05-F{0[2-9],1[013]}.ts',
  { eager: true },
);
const examples = new Map(
  Object.values(modules).map((m) => [m.default.featureId, m.default] as const),
);

const wait = () => new Promise((resolve) => setTimeout(resolve, 20));

const render = async (id: string, values: Record<string, string> = {}) => {
  const target = document.body.appendChild(document.createElement('div'));
  await examples.get(id)!.render(target, values);
  const form = target.querySelector('war-form')!;
  await form.getState();
  await wait();
  return { target, form };
};

const type = async (target: HTMLElement, name: string, value: string) => {
  const input = target.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await wait();
};

const getLines = (target: HTMLElement) =>
  [...target.querySelectorAll('[data-war-error]')]
    .map((line) => line.textContent)
    .filter(Boolean);

afterEach(() => (document.body.innerHTML = ''));

const press = async (target: HTMLElement, name: string) => {
  [...target.querySelectorAll('button')]
    .find((button) => button.textContent === name)!
    .click();
  await wait();
};

const submit = async (form: HTMLElement) => {
  form.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
  await (form as HTMLElement & { updateComplete: Promise<unknown> })
    .updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 100));
};

describe('FORM-A05 display examples', () => {
  it('F02 shows at once only in immediate mode', async () => {
    expect(getLines((await render('FORM-A05-F02')).target)).toEqual([]);
    const { target } = await render('FORM-A05-F02', { mode: 'immediate' });
    expect(getLines(target)).toHaveLength(2);
  });

  it('F03 writes above the input and keeps the lines there', async () => {
    const { target } = await render('FORM-A05-F03', { placement: 'above' });
    const line = target.querySelector('[data-war-error-for="name"]')!;
    expect(line.nextElementSibling?.getAttribute('name')).toBe('name');
  });

  it('F04 lists the messages, the first by priority on top', async () => {
    const { target } = await render('FORM-A05-F04', { all: 'two' });
    await type(target, 'password', 'abc');
    const items = [...target.querySelectorAll('[data-war-error] li')];
    expect(items.map((item) => item.textContent)).toEqual([
      'Use the requested format.',
      expect.any(String),
      '+1 more',
    ]);
  });

  it('F05 names the field and keeps doubled braces', async () => {
    const { target } = await render('FORM-A05-F05');
    await type(target, 'nick', 'a');
    expect(getLines(target)).toEqual(['Nick name: 1 of 3 characters {min}']);
  });

  it('F06 writes the language of the form', async () => {
    const { target, form } = await render('FORM-A05-F06', { locale: 'es' });
    await form.validate();
    await wait();
    const spanish = getLines(target);
    expect(spanish[0]).toMatch(/obligatorio/);
    form.locale = 'en';
    await wait();
    expect(getLines(target)[0]).not.toBe(spanish[0]);
    expect(getLines(target)[1]).toBe('We reply by mail');
  });

  it('F07 picks the plural and calls the function', async () => {
    const { target } = await render('FORM-A05-F07');
    await type(target, 'code', 'a');
    await type(target, 'amount', '1001');
    expect(getLines(target)).toEqual([
      '3 characters at least',
      'No more than 1,000',
    ]);
    await type(target, 'code', '');
    expect(getLines(target)[0]).toBe('Code is needed (en)');
  });

  it('F08 titles the summary and counts one line per field', async () => {
    const { form } = await render('FORM-A05-F08');
    await submit(form);
    const title = form.shadowRoot!.querySelector('h2')!.textContent!.trim();
    expect(title).toBe('2 to fix');
  });

  it('F09 writes text without links', async () => {
    const { form } = await render('FORM-A05-F09', { links: 'text' });
    await submit(form);
    expect(form.shadowRoot!.querySelectorAll('.summary li')).toHaveLength(2);
    expect(form.shadowRoot!.querySelectorAll('.summary a')).toHaveLength(0);
  });

  it('F10 keeps the focus when the event is cancelled', async () => {
    const { form } = await render('FORM-A05-F10', { focus: 'cancel' });
    await submit(form);
    expect(document.activeElement).toBe(document.body);
  });

  it('F11 reads a text of the page', async () => {
    const { target } = await render('FORM-A05-F11', { errors: 'quiet' });
    await press(target, 'Say saved');
    await new Promise((resolve) => setTimeout(resolve, 200));
    const region = document.querySelector('[data-war-live-region="polite"]');
    expect(region!.textContent).toBe('Saved');
  });

  it('F13 sets and clears a message', async () => {
    const { target, form } = await render('FORM-A05-F13');
    await press(target, 'Set');
    expect(form.getErrors()['name']).toEqual(['Taken']);
    await press(target, 'Clear');
    expect(form.hasErrors()).toBe(false);
  });
});
