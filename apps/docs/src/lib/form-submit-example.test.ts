/** The FORM-A12 examples, driven as a reader would. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SERVER_MARKUP } from '../examples/form/FORM-A12-F23.js';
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
    const { target } = await render('FORM-A12-F09', { policy: 'lastField' });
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
    await enter('city');
    expect(getPanel(target).calls).toBe(1);
  });

  it('F09 picks from an open list without sending, and logs each Enter', async () => {
    const { target } = await render('FORM-A12-F09', {});
    const city = target.querySelector<HTMLInputElement>('[name="city"]')!;
    for (const key of ['ArrowDown', 'Enter'])
      city.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    await wait(100);
    expect(city.value).toBe('Quito');
    expect(getPanel(target).calls).toBe(0);
    expect(target.querySelector('ol')!.textContent).toBe(
      'city: picked the option (exempt)',
    );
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
      name: 'action',
      value: 'save',
    });
  });

  it('F12 checks the draft too when it does not skip', async () => {
    const { target } = await render('FORM-A12-F12', {
      skip: false,
      latency: 0,
    });
    await press(target, 'Save draft');
    expect(getPanel(target).submitted).toBeNull();
  });

  const getTimeline = (target: HTMLElement) =>
    [...target.querySelectorAll('li')].map(
      (item) => item.firstChild!.textContent,
    );

  it.each([
    [{}, ['beforeSubmit', 'submitStart', 'success', 'settled: success']],
    [
      { outcome: 'error' },
      ['beforeSubmit', 'submitStart', 'error', 'settled: error'],
    ],
    [{ confirm: false }, ['beforeSubmit', 'cancelled']],
  ])('F13 lists the calls in order with %o', async (values, expected) => {
    const { target } = await render('FORM-A12-F13', values);
    await press(target, 'Delete account');
    await wait(200);
    expect(getTimeline(target)).toEqual(expected);
    await press(target, 'Clear timeline');
    expect(getTimeline(target)).toEqual([]);
  });

  it.each([
    [true, 'The request was cancelled.'],
    [false, ''],
  ])('F14 abortOnUnmount %s on leaving', async (onUnmount, log) => {
    const { target } = await render('FORM-A12-F14', { onUnmount });
    const cancel = () =>
      [...target.querySelectorAll('button')].find(
        (button) => button.textContent === 'Cancel',
      )!;
    expect(cancel().hidden).toBe(true);
    await press(target, 'Build report');
    expect(cancel().hidden).toBe(false);
    await press(target, 'Unmount form');
    expect(target.querySelector('[data-log]')?.textContent ?? '').toBe(log);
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

  it.each([
    // happy-dom raises no `formdata`, so bracket names are checked in browsers.
    [{}, 'POST /echo\nContent-Type: multipart/form-data', 'topics=news'],
    [
      { encType: 'application/x-www-form-urlencoded', names: 'dot' },
      'Content-Type: application/x-www-form-urlencoded',
      'user.name=Ana&user.city=Quito&topics=news',
    ],
    [{ method: 'get', names: 'dot' }, 'GET /echo?', 'user.name=Ana'],
  ])('F22 shows the request for %o', async (values, start, part) => {
    const { target } = await render('FORM-A12-F22', values);
    await press(target, 'Send');
    expect(getPanel(target).request).toContain(start);
    expect(getPanel(target).request).toContain(part);
  });

  const mount = async (values: Record<string, boolean | number>) => {
    const target = document.body.appendChild(document.createElement('div'));
    await examples.get('FORM-A12-F23')!.render(target, values);
    await wait(150);
    return target;
  };

  const logIn = async (target: HTMLElement) => {
    await type(target, 'email', 'ana@example.com');
    await type(target, 'password', 'long enough');
    await press(target, 'Log in');
    await wait(700);
    return getPanel(target).sent;
  };

  it.each([
    [{}, true, 'onSubmit'],
    [{ enhance: false }, false, 'native post'],
    [{ off: true }, undefined, 'native post'],
    [{ delay: 5 }, undefined, 'native post'],
  ])('F23 %o posts once', async (values, isEnhanced, how) => {
    const target = await mount(values);
    const form = target.querySelector('war-form');
    expect(form?.isEnhanced).toBe(isEnhanced);
    const sent = await logIn(target);
    expect(sent).toHaveLength(1);
    expect(sent[0].how).toBe(how);
    expect(sent[0].body).toContain('email=ana%40example.com');
  });

  it.each(['button in the form', 'header button', 'shortcut (Ctrl+S)'])(
    'F24 sends alike from the %s',
    async (trigger) => {
      const { target } = await render('FORM-A12-F24', { trigger });
      await press(target, 'Fire the trigger');
      await wait(100);
      expect(getTimeline(target)).toEqual([
        'start',
        'success',
        'settled: success',
      ]);
    },
  );

  it('F24 answers a send made from code', async () => {
    const { target } = await render('FORM-A12-F24');
    await press(target, 'Submit via API');
    await wait(100);
    expect(getPanel(target).answer).toMatchObject({
      status: 'success',
      result: 'saved Report',
    });
  });

  it.each([true, false])(
    'F26 determinate %s ends full, and abort empties it',
    async (bar) => {
      const values = { size: 1, speed: 100, bar };
      const { target } = await render('FORM-A12-F26', values);
      await press(target, 'Upload');
      expect(target.querySelector('progress')!.value).toBe(1);
      const slow = await render('FORM-A12-F26', { size: 4, speed: 1, bar });
      await press(slow.target, 'Upload');
      await press(slow.target, 'Abort');
      expect(slow.target.querySelector('progress')!.value).toBe(0);
    },
  );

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

  it('F27 retries, sends the trimmed change and exports without secrets', async () => {
    const { target, form } = await render('FORM-A12-F27', {
      fails: true,
      panel: false,
    });
    await type(target, 'note', '  bye ');
    await press(target, 'Sign in');
    await wait(300);
    await press(target, 'Export history as JSON');
    const [entry] = JSON.parse(form.dataset['exported']!);
    expect(entry.attempts).toBe(2);
    expect(form.dataset['exported']).toContain('"bye"');
    expect(form.dataset['exported']).not.toContain('secret');
    expect(target.querySelector('li')).toBeNull();
  });

  it('F23 the server markup is complete without any script', () => {
    const box = new DOMParser().parseFromString(SERVER_MARKUP, 'text/html');
    const form = box.querySelector('form')!;
    expect(form.getAttribute('action')).toBe('/subscribe');
    expect(form.getAttribute('method')).toBe('post');
    const fields = [...form.querySelectorAll('input')];
    expect(
      fields.map((field) => [field.name, field.type, field.required]),
    ).toEqual([
      ['email', 'email', true],
      ['password', 'password', true],
    ]);
    expect(
      fields.every((field) => box.querySelector(`[for="${field.id}"]`)),
    ).toBe(true);
    expect(form.querySelector('button')!.type).toBe('submit');
  });

  it('F06 lists each attempt with what happened to it', async () => {
    const { target } = await render('FORM-A12-F06', { latency: 0.5 });
    await press(target, 'Rapid fire');
    await wait(800);
    expect(getPanel(target).log).toEqual([
      'Coffee 1: answered',
      'Coffee 2: ignored',
      'Coffee 3: ignored',
      'Coffee 4: ignored',
      'Coffee 5: ignored',
    ]);
  });

  it.each([
    [true, ['name', 'street', 'postcode']],
    [false, []],
  ])('F08 touchAllOnSubmit %s', async (touchAll, touched) => {
    const { target } = await render('FORM-A12-F08', { touchAll });
    await press(target, 'Ship');
    expect(getPanel(target).touched).toEqual(touched);
  });

  it.each([
    ['custom', 'id', { id: '7' }],
    ['deep', 'id, name', { id: '7', name: ' ana ' }],
  ])('F11 comparator %s with "%s"', async (compare, include, payload) => {
    const values = { compare, include };
    const { target } = await render('FORM-A12-F11', values);
    await type(target, 'name', ' ana ');
    await press(target, 'Save changes');
    expect(getPanel(target).payload).toEqual(payload);
  });

  it('F19 keeps the name as typed when the server does', async () => {
    const { target } = await render('FORM-A12-F19', { normalize: false });
    await type(target, 'name', 'Bo');
    await press(target, 'Save');
    await wait(100);
    expect(getPanel(target)).toMatchObject({
      values: { name: 'Bo' },
      isDirty: false,
    });
  });
});
