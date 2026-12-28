/** The FORM-A12 examples, driven as a reader would. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/form/FORM-A12-F*.ts',
  {
    eager: true,
  },
);
const examples = new Map(
  Object.values(modules).map((m) => [m.default.featureId, m.default] as const),
);

const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

const render = async (
  id: string,
  values: Record<string, string | boolean | number> = {},
) => {
  const target = document.body.appendChild(document.createElement('div'));
  await examples.get(id)!.render(target, values);
  const form = target.querySelector('war-form')!;
  await form.getState();
  await wait();
  return { target, form };
};

const press = async (target: HTMLElement, name: string) => {
  [...target.querySelectorAll('button')]
    .find((button) => button.textContent === name)!
    .click();
  await wait(150);
};

const type = async (target: HTMLElement, name: string, value: string) => {
  const input = target.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await wait();
};

const getPanel = (target: HTMLElement) =>
  JSON.parse(target.querySelector('pre')!.textContent!);

afterEach(() => (document.body.innerHTML = ''));

describe('submit lifecycle examples', () => {
  it('F01 shows one payload, and says when the browser would navigate', async () => {
    const { target } = await render('FORM-A12-F01');
    await press(target, 'Prefill sample values');
    await press(target, 'Send message');
    expect(getPanel(target)).toMatchObject({
      calls: 1,
      'Last payload': {
        name: 'Ana',
        email: 'ana@example.com',
        message: 'Hello',
      },
    });
    await press(target, 'Clear payload');
    expect(getPanel(target)['Last payload']).toBeNull();
    const other = await render('FORM-A12-F01', { prevent: false });
    await press(other.target, 'Send message');
    expect(
      other.target.querySelector('[role="status"]')!.textContent,
    ).toContain('leave the page');
  });

  it('F02 shows pending and then success', async () => {
    const { target, form } = await render('FORM-A12-F02', { latency: 0.3 });
    const badge = target.querySelector('output')!;
    expect(badge.textContent).toBe('idle');
    await press(target, 'Sign up');
    expect(badge.textContent).toBe('pending');
    expect(form.querySelector('button')!.textContent).toContain('Submitting…');
    await wait(300);
    expect(badge.textContent).toBe('success');
    expect(form.querySelector('button')!.textContent).toBe('Sign up');
  });

  it('F03 confirms once and takes the banner back on an edit', async () => {
    const { target } = await render('FORM-A12-F03', { latency: 0 });
    await press(target, 'Subscribe');
    const banner = target.querySelector('[data-banner]')!;
    expect(banner.textContent).toBe('Check your mail to confirm.');
    expect(target.querySelector('[data-calls]')!.textContent).toBe(
      'onSubmitSuccess calls: 1',
    );
    await type(target, 'email', 'bo@example.com');
    expect(banner.textContent).toBe('');
  });

  it.each(['503', 'network error', 'thrown exception'])(
    'F04 keeps the values and shows the summary after a %s',
    async (outcome) => {
      const { target, form } = await render('FORM-A12-F04', { outcome });
      await press(target, 'Pay');
      await vi.waitFor(() => expect(getPanel(target).submitFailed).toBe(true));
      await wait(100);
      expect(form.getValue('holder')).toBe('Ana Diaz');
      // The summary is inside war-form, so the element itself holds document focus.
      expect(document.activeElement).toBe(form);
      const focused = form.shadowRoot!.activeElement;
      expect(focused?.getAttribute('part')).toBe('summary');
      if (outcome === '503')
        expect(focused!.textContent).toContain('did not go through');
      expect(target.querySelector('[data-report]')!.textContent).toContain(
        'onSubmitError: ',
      );
      expect(form.getErrors()['']).toHaveLength(1);
    },
  );

  it('F05 puts each message on its field and focuses the first', async () => {
    const { target, form } = await render('FORM-A12-F05');
    await press(target, 'Register');
    await wait(100);
    expect(Object.keys(form.getErrors()).sort()).toEqual([
      '',
      'account.email',
      'username',
    ]);
    const user = target.querySelector('[name="username"]')!;
    expect(user.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(user);
    await type(target, 'username', 'ana');
    expect(form.getErrors()['username']).toBeUndefined();
  });

  it('F08 stops an incomplete form and focuses the first missing field', async () => {
    const { target } = await render('FORM-A12-F08');
    await press(target, 'Ship');
    expect(getPanel(target)).toMatchObject({ sent: 0, submitCount: 1 });
    expect(target.querySelector('[data-report]')!.textContent).toBe(
      'Stopped: street, postcode. Name was "Ana".',
    );
    expect(document.activeElement?.getAttribute('name')).toBe('street');
    await type(target, 'street', 'Calle 1');
    await type(target, 'postcode', '050001');
    await press(target, 'Ship');
    expect(getPanel(target)).toMatchObject({ sent: 1, submitCount: 2 });
  });

  it('F07 blocks until something changed, and says why', async () => {
    const { target } = await render('FORM-A12-F07', { latency: 0 });
    await press(target, 'Save settings');
    expect(getPanel(target)).toEqual({ reason: 'pristine', calls: 0 });
    await type(target, 'name', 'Bo');
    await press(target, 'Save settings');
    expect(getPanel(target).calls).toBe(1);
  });

  it('F09 sends from the last field only', async () => {
    const { target } = await render('FORM-A12-F09', {});
    const enter = async (name: string) => {
      target.querySelector(`[name="${name}"]`)!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
      await new Promise((done) => setTimeout(done, 50));
    };
    await enter('name');
    expect(getPanel(target).calls).toBe(0);
    await enter('note');
    expect(getPanel(target).calls).toBe(0);
  });

  it('F20 lists what was edited while saving', async () => {
    const { target } = await render('FORM-A12-F20', { latency: 400 });
    await press(target, 'Save notes');
    await type(target, 'notes', 'late');
    expect(getPanel(target).changedSinceSubmit).toEqual(['notes']);
    await new Promise((done) => setTimeout(done, 450));
    expect(Object.keys(getPanel(target).dirtyFields)).toEqual(['notes']);
  });

  it('F10 sends trimmed values and leaves the fields', async () => {
    const { target } = await render('FORM-A12-F10');
    await press(target, 'Save profile');
    expect(getPanel(target)).toMatchObject({
      sent: { name: 'Ana', age: 7 },
      raw: { name: '  Ana  ', age: '7' },
    });
  });

  it('F15 ends a slow send as a timeout', async () => {
    const { target } = await render('FORM-A12-F15', {
      timeout: 20,
      latency: 500,
    });
    await press(target, 'Send report');
    await new Promise((done) => setTimeout(done, 60));
    expect(getPanel(target).submitErrorKind).toBe('timeout');
  });

  it('F16 retries with the values of now', async () => {
    const { target } = await render('FORM-A12-F16', {});
    await press(target, 'Send order');
    await type(target, 'name', 'Eva');
    await press(target, 'Retry');
    expect(getPanel(target)).toMatchObject({
      sent: [{ name: 'Ana' }, { name: 'Eva' }],
    });
  });

  it('F17 succeeds on the third attempt, and never retries a 422', async () => {
    const { target } = await render('FORM-A12-F17', { delay: 40 });
    await press(target, 'Send report');
    await wait(300);
    expect(getPanel(target)).toMatchObject({
      submitStatus: 'success',
      calls: 3,
    });
    const other = await render('FORM-A12-F17', { failure: '422', delay: 40 });
    await press(other.target, 'Send report');
    expect(getPanel(other.target)).toMatchObject({
      submitStatus: 'error',
      calls: 1,
    });
  });

  it('F21 logs the slow answer as stale', async () => {
    const { target } = await render('FORM-A12-F21', { slow: 500, keys: false });
    await press(target, 'Save slowly');
    await press(target, 'Save fast');
    await wait(600);
    expect(getPanel(target).submitResult).toBe('fast saved');
    const log = [...target.querySelectorAll('li')].map((li) => li.textContent);
    expect(log.map((line) => line.trim())).toEqual([
      'send 1 slow',
      'send 2 fast',
      'stale 1',
    ]);
  });

  it('F18 guesses at once and takes it back on a failure', async () => {
    const { target } = await render('FORM-A12-F18', {
      fails: true,
      latency: 200,
    });
    await type(target, 'name', 'Nova');
    await press(target, 'Rename');
    const sidebar = target.querySelector('output')!;
    expect(sidebar.value).toBe('Nova');
    await wait(200);
    expect(sidebar.value).toBe('Atlas');
    expect(getPanel(target)).toMatchObject({ rollbacks: 1 });
  });

  it('F25 shows what is heard', async () => {
    const { target } = await render('FORM-A12-F25', { latency: 300 });
    await press(target, 'Save profile');
    await wait(600);
    expect(target.querySelector('[data-mirror]')!.textContent).toBe(
      'polite: Changes saved.',
    );
  });

  it('F11 sends what changed and the id, and drops a revert', async () => {
    const { target } = await render('FORM-A12-F11');
    await type(target, 'name', 'Bo');
    await press(target, 'Save changes');
    expect(getPanel(target).payload).toEqual({ id: '7', name: 'Bo' });
    await type(target, 'name', 'Ana');
    await press(target, 'Save changes');
    expect(getPanel(target).payload).toEqual({ id: '7' });
  });

  it('F12 sends a draft without a body and stops publishing', async () => {
    const { target } = await render('FORM-A12-F12', { latency: 0 });
    await press(target, 'Publish');
    expect(getPanel(target).submitted).toBeNull();
    await press(target, 'Publish from code');
    expect(getPanel(target).submitted).toBeNull();
    await press(target, 'Save draft');
    expect(getPanel(target).submitted).toEqual({
      intent: 'draft',
      button: 'Save draft',
    });
  });

  const getTimeline = (target: HTMLElement) =>
    [...target.querySelectorAll('li')].map(
      (item) => item.firstChild!.textContent,
    );

  it.each([
    [{}, ['beforeSubmit', 'submitStart', 'success', 'settled: success']],
    [
      { fail: true },
      ['beforeSubmit', 'submitStart', 'error', 'settled: error'],
    ],
    [{ confirm: false }, ['beforeSubmit', 'cancelled']],
  ])('F13 lists the calls in order with %o', async (values, expected) => {
    const { target } = await render('FORM-A12-F13', values);
    await press(target, 'Delete account');
    await wait(200);
    expect(getTimeline(target)).toEqual(expected);
  });

  it('F14 cancels the request and shows no error', async () => {
    const { target, form } = await render('FORM-A12-F14');
    await press(target, 'Build report');
    await press(target, 'Cancel');
    expect(getPanel(target)).toMatchObject({
      submitStatus: 'aborted',
      isSubmitting: false,
    });
    expect(target.querySelector('[data-log]')!.textContent).toBe(
      'The request was cancelled.',
    );
    expect(form.getErrors()).toEqual({});
  });

  it.each([
    ['keep', 'Bo', false],
    ['reset', 'Ana', false],
    ['clear', '', false],
    ['reinitialize', 'BO', false],
  ])('F19 %s shows the name "%s"', async (mode, name, isDirty) => {
    const { target } = await render('FORM-A12-F19', { mode });
    await type(target, 'name', 'Bo');
    await press(target, 'Save');
    await wait(100);
    expect(getPanel(target)).toMatchObject({ values: { name }, isDirty });
  });

  it.each([
    ['ignore', ['Coffee 1'], 4],
    ['queueLatest', ['Coffee 1', 'Coffee 5'], 3],
    ['allow', [1, 2, 3, 4, 5].map((shot) => `Coffee ${shot}`), 0],
  ])('F06 %s: five submits in 200 ms', async (strategy, requests, dropped) => {
    const { target } = await render('FORM-A12-F06', { strategy, latency: 0.5 });
    await press(target, 'Rapid fire');
    await wait(1300);
    const panel = getPanel(target);
    expect(panel.requests).toEqual(requests);
    expect(panel.ignored).toHaveLength(dropped);
    expect(panel.acceptedSubmitCount).toBe(requests.length);
  });

  it('F22 lists what the browser would post', async () => {
    const { target } = await render('FORM-A12-F22');
    await press(target, 'Send');
    const names = getPanel(target).posted.map(([name]: [string]) => name);
    expect(names).toHaveLength(2);
  });

  it.each([
    [true, true],
    [false, false],
  ])('F23 enhance %s', async (enhance, isEnhanced) => {
    const { form } = await render('FORM-A12-F23', { enhance });
    await wait(100);
    expect(form.isEnhanced).toBe(isEnhanced);
    expect(form.hasAttribute('data-warform-enhanced')).toBe(isEnhanced);
  });

  it('F24 answers a send made from code', async () => {
    const { target } = await render('FORM-A12-F24');
    await press(target, 'Save from code');
    await wait(100);
    expect(getPanel(target).answer).toMatchObject({
      status: 'success',
      result: 'saved Report',
    });
  });

  it('F26 fills the bar', async () => {
    const { target } = await render('FORM-A12-F26', { step: 5 });
    await press(target, 'Upload');
    await wait(400);
    expect(target.querySelector('progress')!.value).toBe(1);
  });

  it('F27 lists a send with its password masked', async () => {
    const { target } = await render('FORM-A12-F27');
    await press(target, 'Sign in');
    await wait(100);
    const entry = [...target.querySelectorAll('button')].find((button) =>
      button.textContent!.startsWith('#1'),
    )!;
    entry.click();
    expect(target.querySelector('li pre')!.textContent).toContain('[redacted]');
    expect(target.querySelector('li pre')!.textContent).not.toContain('secret');
  });
});
