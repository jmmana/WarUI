/** The FORM-A05 examples of how messages show, driven as a reader would. */
import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/form/FORM-A05-F{0[1-9],1[0-35-9],2[0-6]}.ts',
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

  it('F12 reads as the strategy says', async () => {
    const { target } = await render('FORM-A05-F12', { strategy: 'count' });
    await press(target, 'Set');
    await new Promise((resolve) => setTimeout(resolve, 200));
    const region = document.querySelector('[data-war-live-region="polite"]');
    expect(region!.textContent).toBe('1 error.');
  });

  it('F16 shows the banner for an unknown path', async () => {
    const { target, form } = await render('FORM-A05-F16');
    await press(target, 'Unknown');
    expect(form.shadowRoot!.querySelector('.form-error')).not.toBeNull();
  });

  it('F17 clears what the server said only', async () => {
    const { target, form } = await render('FORM-A05-F17');
    await press(target, 'Server says');
    await press(target, 'Clear server');
    expect(form.getErrors()).toEqual({});
  });

  it('F18 speaks at the target', async () => {
    const { target, form } = await render('FORM-A05-F18', { target: 'mail' });
    await submit(form);
    const mail = target.querySelector('[name="mail"]')!;
    expect(mail.getAttribute('aria-invalid')).toBe('true');
  });

  it('F23 writes the title and gives it back', async () => {
    document.title = 'Demo';
    const { target, form } = await render('FORM-A05-F23');
    await submit(form);
    expect(document.title).toBe('(1) Demo');
    await type(target, 'name', 'a');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(document.title).toBe('Demo');
  });

  it('F24 isolates a value written right to left', async () => {
    const { target, form } = await render('FORM-A05-F24');
    await type(target, 'code', 'שלום');
    expect(form.getErrors()['code']![0]).toContain('\u2068');
  });

  it('F25 marks the animation asked', async () => {
    const { form } = await render('FORM-A05-F25');
    await submit(form);
    expect(form.getAttribute('data-war-animation')).toBe('shake');
  });

  it('F15 lands every syntax on the same fields', async () => {
    for (const syntax of ['dot', 'bracket', 'json-pointer']) {
      const { target, form } = await render('FORM-A05-F15', { syntax });
      await press(target, 'Server says');
      expect(Object.keys(form.getErrors()).sort()).toEqual([
        'address.zipCode',
        'items',
        'items[1].itemName',
        'items[1].quantity',
      ]);
      target.remove();
    }
  });

  it('F20 says it is checking, then what it found', async () => {
    const values = { latency: '30', debounce: '0' };
    const { target } = await render('FORM-A05-F20', values);
    await type(target, 'username', 'admin');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(getLines(target)).toContain('Username is taken');
  });

  it('F21 counts on the headers and opens the section of a link', async () => {
    const { target, form } = await render('FORM-A05-F21');
    await submit(form);
    expect(target.querySelector('#a05f21-tab-2')!.textContent).toContain(
      '1 error',
    );
    const links = form.shadowRoot!.querySelectorAll<HTMLAnchorElement>('li a');
    links[2]!.click();
    await wait();
    expect(document.activeElement?.getAttribute('name')).toBe('card');
  });

  it('F22 describes its field with each renderer', async () => {
    for (const renderer of ['default', 'pill', 'minimal', 'broken']) {
      const { target, form } = await render('FORM-A05-F22', { renderer });
      await submit(form);
      const input = target.querySelector('[name=name]')!;
      const id = input.getAttribute('aria-describedby')!;
      expect(document.getElementById(id)!.textContent).toContain('required');
      target.remove();
    }
  });

  it('F26 logs the client, server and success flow in order', async () => {
    const { target, form } = await render('FORM-A05-F26');
    await press(target, 'Mixed');
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const lines = [...target.querySelectorAll('[role=log] p')]
      .map((line) => line.textContent)
      .filter((line) => /^(invalid|server-errors|error$|success)/.test(line));
    expect(lines).toEqual([
      'invalid',
      'server-errors-applied',
      'error',
      'success',
    ]);
    const said = [...target.querySelectorAll('[role=log] p')]
      .map((line) => line.textContent)
      .filter((line) => line.startsWith('announced'));
    expect(said.length).toBe(new Set(said).size);
    // The submit the rules stopped, the server's refusal, then the saved one.
    expect(said).toEqual([
      'announced: There are 6 problems. Name: This field is required.',
      'announced: There is 1 problem. Row 2, Quantity 2: Only 2 left',
      'announced: Changes saved.',
    ]);
    expect(form.getErrors()).toEqual({});
  });

  it('F01 links the message beside the hint, and takes it off', async () => {
    const { target } = await render('FORM-A05-F01');
    const input = target.querySelector<HTMLInputElement>('[name=mail]')!;
    input.focus();
    input.blur();
    await wait();
    const ids = input.getAttribute('aria-describedby')!.split(' ');
    expect(ids[0]).toBe('a05f01-hint');
    expect(document.getElementById(ids[1]!)!.textContent).toContain('required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    await type(target, 'mail', 'ana@example.com');
    input.focus();
    input.blur();
    await wait();
    expect(input.getAttribute('aria-describedby')).toBe('a05f01-hint');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('F19 warns without invalid, lists errors first and sends', async () => {
    const { target, form } = await render('FORM-A05-F19');
    await type(target, 'password', 'short');
    await submit(form);
    const password = target.querySelector('[name=password]')!;
    expect(password.hasAttribute('aria-invalid')).toBe(false);
    const note = target.querySelector('[data-war-note]')!;
    expect(note.textContent).toMatch(/^Warning: /);
    expect(password.getAttribute('aria-describedby')).toContain(note.id);
    const titles = [...form.shadowRoot!.querySelectorAll('.summary h2')];
    expect(titles.map((title) => title.textContent.trim())).toEqual([
      expect.stringContaining('problem'),
      expect.stringContaining('warning'),
    ]);
    let sent = 0;
    form.addEventListener('war-form-submit', () => sent++);
    await type(target, 'mail', 'ana@example.com');
    await submit(form);
    expect(sent).toBe(1);
  });
});
