import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<label>Name <input name="name" id="name"></label>
  <label>Mail <input name="mail" id="mail"></label>`;
const sleep = (ms = 60) => new Promise((done) => setTimeout(done, ms));
const mount = (options: object = {}) =>
  createMounted(options as never, MARKUP);
const banner = (form: HTMLElement) =>
  form.shadowRoot!.querySelector<HTMLElement>('.form-error');
const polite = () =>
  document.querySelector('[data-war-live-region="polite"]')!.textContent;

afterEach(async () => {
  document.body.innerHTML = '';
  await sleep(0);
});

describe('FORM-A05-F14 server answers', () => {
  it('says of the whole form what cannot be read', async () => {
    for (const answer of ['<html>', { status: 500 }, [1, 2], null]) {
      const form = await mount();
      await form.setExternalErrors(answer);
      expect(form.getErrors()['']).toEqual([
        'The form could not be sent. Try again.',
      ]);
      document.body.innerHTML = '';
    }
  });

  it('takes an empty answer as no messages', async () => {
    const form = await mount();
    await form.setExternalErrors({});
    expect(form.getErrors()).toEqual({});
  });
});

describe('FORM-A05-F16 messages of the whole form', () => {
  it('drops or reports what has no field, as asked', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const unmappedErrorPolicy of ['drop', 'console']) {
      const form = await mount({ unmappedErrorPolicy });
      await form.setExternalErrors({ nowhere: 'Lost' });
      expect(form.getErrors()).toEqual({});
      document.body.innerHTML = '';
    }
    expect(warn).toHaveBeenCalledWith(
      'war-form: a server message for "nowhere" has no field.',
    );
    warn.mockRestore();
  });

  it('keeps a dismissed banner away without clearing the message', async () => {
    const form = await mount({ formErrorDismissible: true });
    await form.setExternalErrors({ '': '<b>Declined</b>' });
    await updateSettled();
    expect(banner(form)!.getAttribute('role')).toBe('alert');
    expect(banner(form)!.querySelector('b')).toBeNull();
    banner(form)!.querySelector('button')!.click();
    await updateSettled();
    expect(banner(form)).toBeNull();
    expect(form.getErrors()['']).toEqual(['<b>Declined</b>']);
  });

  it('writes in the banner, the summary or both', async () => {
    const texts = async (formErrorPlacement: string) => {
      const form = await mount({ formErrorPlacement, errorSummary: true });
      await form.setExternalErrors({ '': 'Declined' });
      await updateSettled();
      const made = [
        !!banner(form),
        !!form.shadowRoot!.querySelector('.summary li'),
      ];
      document.body.innerHTML = '';
      return made;
    };
    expect(await texts('banner')).toEqual([true, false]);
    expect(await texts('summary-only')).toEqual([false, true]);
    expect(await texts('both')).toEqual([true, true]);
  });

  it('gives the banner the focus when it is all there is', async () => {
    const form = await mount();
    await form.setExternalErrors({ '': 'Declined' }, { focus: true });
    await updateSettled();
    expect(form.shadowRoot!.activeElement).toBe(banner(form));
  });
});

describe('FORM-A05-F17 when server messages go', () => {
  it('clears one source and keeps the others', async () => {
    const form = await mount({ fields: { mail: { rules: { email: true } } } });
    await setTyped('#mail', 'x');
    await form.validate();
    await form.setExternalErrors({ name: 'Taken' });
    await form.setFieldError('name', 'Mine');
    await form.setExternalErrors({ name: 'Taken' });
    await form.clearErrors({ source: 'server' });
    expect(Object.keys(form.getErrors())).toEqual(['mail']);
  });

  it('waits for the field to be left with blur', async () => {
    const form = await mount({ externalErrorClearOn: 'blur' });
    await form.setExternalErrors({ name: 'Taken' });
    await setTyped('#name', 'a');
    expect(form.getErrors()['name']).toEqual(['Taken']);
    const input = document.querySelector<HTMLInputElement>('#name')!;
    input.focus();
    input.blur();
    await sleep();
    expect(form.getErrors()['name']).toBeUndefined();
  });
});

describe('FORM-A05-F18 group messages', () => {
  it('shows them at the errorTarget', async () => {
    const form = await createMounted(
      {
        groups: {
          range: {
            errorTarget: 'mail',
            validators: [() => 'The range is backwards.'],
          },
        },
      },
      `<fieldset data-war-group="range">${MARKUP}</fieldset>`,
    );
    await form.validate();
    await updateSettled();
    const mail = document.querySelector('#mail')!;
    expect(mail.getAttribute('aria-invalid')).toBe('true');
    expect(
      document.querySelector('#name')!.getAttribute('aria-invalid'),
    ).toBeNull();
  });
});

describe('FORM-A05-F12 strategies', () => {
  const said = async (strategy: string) => {
    const form = await mount({
      liveAnnouncements: { strategy, debounceMs: 0 },
    });
    await form.setFieldError('name', 'Taken');
    await sleep();
    const added = polite();
    await form.clearFieldError('name');
    await sleep();
    return [added, polite()];
  };

  it('says the count, the field or the list', async () => {
    expect(await said('count')).toEqual(['1 error.', 'No errors.']);
    document.body.innerHTML = '';
    await sleep();
    expect(await said('count-and-field')).toEqual([
      '1 error. Name: Taken',
      'Name is fixed. No errors.',
    ]);
    document.body.innerHTML = '';
    await sleep();
    expect((await said('full'))[0]).toBe('Name: Taken');
  });

  it('takes your own words, and says nothing with none', async () => {
    const form = await mount({
      liveAnnouncements: {
        strategy: 'count',
        templates: { add: '{count} to see: {label}' },
        debounceMs: 0,
      },
    });
    await form.setFieldError('mail', 'Bounced');
    await sleep();
    expect(polite()).toBe('1 to see: Mail');
    document.body.innerHTML = '';
    await sleep();
    const quiet = await mount({
      liveAnnouncements: { strategy: 'none', debounceMs: 0 },
    });
    await quiet.setFieldError('mail', 'Bounced');
    await sleep();
    expect(polite()).toBe('');
  });
});

describe('FORM-A05-F23 page title', () => {
  const options = {
    documentTitlePrefix: { enabled: true },
    fields: { name: { rules: { required: true } } },
  };

  it('prefixes once, follows the app and restores', async () => {
    document.title = 'Sign up';
    const form = await mount(options);
    await form.submit();
    await sleep();
    await form.submit();
    await sleep();
    expect(document.title).toBe('Error (1): Sign up');
    document.title = 'Sign up, step 2';
    await setTyped('#name', 'a');
    await form.validate();
    await sleep();
    expect(document.title).toBe('Sign up, step 2');
  });

  it('gives the title back when the form leaves', async () => {
    document.title = 'Sign up';
    const form = await mount(options);
    await form.submit();
    await sleep();
    form.remove();
    expect(document.title).toBe('Sign up');
  });
});

describe('FORM-A05-F24 direction', () => {
  it('isolates right-to-left text on screen, not in speech', async () => {
    const form = await mount({
      messages: { name: 'No: {value}' },
      fields: { name: { rules: { maxLength: 1 } } },
      liveAnnouncements: { debounceMs: 0 },
      validateOn: 'change',
    });
    await setTyped('#name', 'שלום');
    await sleep();
    const [message] = form.getErrors()['name']!;
    expect(message).toBe('No: \u2068שלום\u2069');
    await form.announce(message!);
    await sleep();
    expect(polite()).toBe('No: שלום');
  });
});

describe('FORM-A05-F25 movement', () => {
  it('marks the form with the animation asked', async () => {
    const form = await mount({
      errorAnimation: 'shake',
      fields: { name: { rules: { required: true } } },
    });
    await form.validate();
    await updateSettled();
    expect(form.getAttribute('data-war-animation')).toBe('shake');
  });
});
