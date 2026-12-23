/** Each FORM-A03 rule example, driven as a reader would. */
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

describe('FORM-A03 rule examples', () => {
  it('F01 asks for the field and stops when required is off', async () => {
    const on = await render('FORM-A03-F01', {
      message: 'Please tell us your name.',
    });
    expect(getError(on, 'answer')).toBeUndefined();
    await type(on, 'answer', '   ');
    expect(getError(on, 'answer')).toBe('Please tell us your name.');
    const off = await render('FORM-A03-F01', { required: false });
    await type(off, 'answer', ' ');
    expect(getError(off, 'answer')).toBeUndefined();
    const box = await render('FORM-A03-F01', { type: 'checkbox' });
    expect(await box.querySelector('war-form')!.checkValidity()).toBe(false);
  });

  it('F02 shows the count and both limits', async () => {
    const target = await render('FORM-A03-F02', { min: 3, max: 5 });
    await type(target, 'review', 'ab');
    expect(getError(target, 'review')).toContain('(2 now)');
    expect(target.querySelector('[data-war-hint]')!.textContent).toBe('2 / 5');
  });

  it('F03 builds the message from the description and reports a bad regex', async () => {
    const target = await render('FORM-A03-F03');
    await type(target, 'code', '12');
    expect(getError(target, 'code')).toBe('Use this format: 5 digits.');
    const broken = await render('FORM-A03-F03', { regex: '(' });
    expect(broken.querySelector('pre')!.textContent).toContain('Configuration');
  });

  it('F04 checks numbers and dates', async () => {
    const target = await render('FORM-A03-F04');
    await type(target, 'size', '0');
    expect(getError(target, 'size')).toBe('Use a value between 1 and 12.');
    await type(target, 'second', '2000-01-01');
    expect(getError(target, 'second')).toBeDefined();
  });

  it('F05 refuses the bad samples', async () => {
    const mail = await render('FORM-A03-F05', { sample: 'ana@@example' });
    expect(getError(mail, 'email')).toBe(
      'Enter an email address like name@example.com.',
    );
    const local = { sample: 'http://localhost' };
    const site = await render('FORM-A03-F05', local);
    expect(getError(site, 'website')).toBeDefined();
    const open = await render('FORM-A03-F05', { ...local, tld: false });
    expect(getError(open, 'website')).toBeUndefined();
  });

  it('F06 reports the mismatch on the confirmation', async () => {
    const target = await render('FORM-A03-F06');
    await type(target, 'password', 'a');
    await type(target, 'confirm', 'b');
    expect(getError(target, 'confirm')).toBe('This value must match Password.');
    await type(target, 'password', 'b');
    expect(getError(target, 'confirm')).toBeUndefined();
  });

  it('F07 shows its own messages and survives a throw', async () => {
    const target = await render('FORM-A03-F07', { many: true });
    await type(target, 'coupon', '1');
    const state = () =>
      target.querySelector('war-form')!.getFieldState('coupon');
    expect(state().errors.map((result) => result.key)).toEqual([
      'prefix',
      'sum',
    ]);
    const boom = await render('FORM-A03-F07', { boom: true });
    await type(boom, 'coupon', 'x');
    expect(boom.querySelector('pre')!.textContent).toContain('broke');
  });

  it('F09 logs why each check ran', async () => {
    const target = await render('FORM-A03-F09', { code: 'change' });
    await type(target, 'name', 'a');
    await type(target, 'code', '1');
    const log = target.querySelector('pre')!.textContent;
    expect(log).toContain('code: change');
    expect(log).not.toContain('name:');
  });

  it('F12 keeps warnings from blocking until told', async () => {
    const soft = await render('FORM-A03-F12');
    await type(soft, 'password', 'a1');
    const form = soft.querySelector('war-form')!;
    expect([form.valid, form.hasWarnings]).toEqual([true, true]);
    const strict = await render('FORM-A03-F12', { warning: true });
    await type(strict, 'password', 'a1');
    expect(strict.querySelector('war-form')!.valid).toBe(false);
  });

  it('F08 marks each rule, follows a move and the strategy', async () => {
    const target = await render('FORM-A03-F08', { strategy: 'all' });
    const read = () =>
      [...target.querySelectorAll('li')].map((item) => item.textContent);
    await type(target, 'password', 'abc');
    expect(read().join()).toContain('At least 8 characters: not met');
    expect(read().join()).toContain('At most 16 characters: met');
    expect(read().join()).toContain('Has a digit: not met');
    const first = await render('FORM-A03-F08');
    await type(first, 'password', 'abc');
    const shown = () => first.querySelector('war-form')!.getErrors();
    expect(shown()['password']).toHaveLength(1);
    expect(first.querySelector('ol')!.textContent).toContain('not checked');
    first
      .querySelector<HTMLButtonElement>('[aria-label="Move up: Has a digit"]')!
      .click();
    expect(first.querySelectorAll('li')[2]!.textContent).toContain('digit');
  });

  it('F10 checks once after the typing pauses', async () => {
    const target = await render('FORM-A03-F10', { debounceMs: 50 });
    const runs = () => target.querySelector('[data-runs]')!.textContent;
    for (const text of ['a', 'ab']) await type(target, 'username', text);
    expect(runs()).toBe('0');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(runs()).toBe('1');
    expect(getError(target, 'username')).toBe('Use 3 letters or more.');
  });

  it('F11 keeps messages back until the first submit', async () => {
    const target = await render('FORM-A03-F11');
    const form = target.querySelector('war-form')!;
    await type(target, 'name', '');
    expect(target.querySelector('[data-war-error]')).toBeNull();
    expect(form.valid).toBe(false);
    target.querySelector('form')!.requestSubmit();
    await wait();
    await wait();
    expect(form.submitCount).toBe(1);
    expect(target.querySelectorAll('[data-war-error]').length).toBe(4);
  });

  it('F13 rewrites the messages in another language', async () => {
    const target = await render('FORM-A03-F13');
    await type(target, 'total', '2');
    expect(getError(target, 'total')).toContain('1,500.5');
    [...target.querySelectorAll('button')]
      .find((button) => button.textContent === 'Switch language')!
      .click();
    await wait();
    await wait();
    expect(getError(target, 'total')).toContain('o más');
    const german = await render('FORM-A03-F13', { locale: 'de' });
    await type(german, 'name', 'ab');
    expect(getError(german, 'name')).toBe('Mindestens 3 Zeichen.');
  });

  const pause = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  it('F14 waits for the server and names a taken user', async () => {
    const target = await render('FORM-A03-F14', { latency: 30 });
    const form = target.querySelector('war-form')!;
    await type(target, 'username', 'admin');
    expect(form.pending).toBe(true);
    await pause(80);
    expect(getError(target, 'username')).toBe('"admin" is taken.');
  });

  it('F15 cancels the older request', async () => {
    const target = await render('FORM-A03-F15', { jitter: 200 });
    await type(target, 'username', 'a');
    await type(target, 'username', 'ab');
    await pause(250);
    expect(target.querySelector('ol')!.textContent).toContain('cancelled');
    expect(getError(target, 'username')).toBe('Checked "ab".');
    const naive = await render('FORM-A03-F15', { jitter: 200, cancel: false });
    await type(naive, 'username', 'a');
    await type(naive, 'username', 'ab');
    await pause(250);
    expect(naive.querySelector('[data-result]')!.textContent).toContain(
      'Stale',
    );
  });

  it('F16 applies the policy and retries', async () => {
    const target = await render('FORM-A03-F16', {
      rate: 100,
      policy: 'warning',
    });
    const form = target.querySelector('war-form')!;
    await type(target, 'username', 'ann');
    await pause(350);
    expect(form.getFieldState('username').warnings).toHaveLength(1);
    const starts: unknown[] = [];
    form.addEventListener('war-form-async-validation-start', (e) =>
      starts.push(e),
    );
    [...target.querySelectorAll('button')]
      .find((button) => button.textContent === 'Retry the username check')!
      .click();
    await pause(20);
    expect(starts).toHaveLength(1);
  });

  it('F17 asks once for a value seen before', async () => {
    const target = await render('FORM-A03-F17');
    for (const text of ['admin', 'ann', 'ADMIN']) {
      await type(target, 'username', text);
      await pause(230);
    }
    expect(target.querySelector('[data-runs]')!.textContent).toBe('2');
    expect(getError(target, 'username')).toBe('"admin" is taken.');
  });

  it('F18 checks the end again when the start changes', async () => {
    for (const depends of [true, false]) {
      const target = await render('FORM-A03-F18', { depends });
      await type(target, 'start', '2026-03-01');
      await type(target, 'end', '2026-03-05');
      await type(target, 'start', '2026-03-09');
      expect(getError(target, 'end')).toBe(
        depends ? 'End must be after start.' : undefined,
      );
      document.body.innerHTML = '';
    }
  });

  it('F19 shows the group message at the legend until a field is filled', async () => {
    const target = await render('FORM-A03-F19', { mark: true });
    const line = () =>
      target.querySelector('fieldset > [data-war-error]')?.textContent;
    target.querySelector('form')!.requestSubmit();
    await wait();
    await wait();
    expect(line()).toBe('Give a phone or an email.');
    expect(
      target.querySelector('[name="phone"]')!.getAttribute('aria-invalid'),
    ).toBe('true');
    await type(target, 'phone', '1');
    expect(line()).toBeUndefined();
  });

  it('F20 names the difference until the total matches', async () => {
    const target = await render('FORM-A03-F20');
    const form = target.querySelector('war-form')!;
    await type(target, 'rent', '60');
    await wait();
    expect(form.errors).toEqual(['The total is 60: 40 to go.']);
    await type(target, 'food', '40');
    await wait();
    expect(form.errors).toEqual([]);
  });
});
