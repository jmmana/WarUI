import { afterEach, describe, expect, it } from 'vitest';
import { lightErrorStyles } from './form-error-styles.js';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<form><label>Name <input name="name" id="name"></label>
  <label>Mail <input name="mail" id="mail"></label>
  <button type="submit">Save</button></form>`;
const req = { rules: { required: true } };
const sleep = (ms = 60) => new Promise((done) => setTimeout(done, ms));
const mount = (options: object = {}) => createMounted(options as never, MARKUP);

/** Every text written into a live region, in order. */
function watchSpeech(): string[] {
  const heard: string[] = [];
  new MutationObserver((records) => {
    for (const { target } of records) {
      const region = (target as Element).closest?.('[data-war-live-region]');
      if (region?.textContent) heard.push(region.textContent);
    }
  }).observe(document.body, { childList: true, subtree: true });
  return heard;
}

const leave = async (id: string) => {
  const input = document.getElementById(id) as HTMLInputElement;
  input.focus();
  input.blur();
  await sleep();
};

afterEach(async () => {
  document.body.innerHTML = '';
  await sleep(0);
});

describe('announcements follow what is shown', () => {
  const options = {
    errorDisplayMode: 'touched',
    fields: { name: req, mail: req },
    liveAnnouncements: { strategy: 'count-and-field', debounceMs: 0 },
  };

  it('never calls a held error fixed, and says it when it shows', async () => {
    const form = await mount(options);
    const heard = watchSpeech();
    await form.validate();
    await sleep();
    await setTyped('#name', 'a');
    await sleep();
    expect(heard.join(' ')).not.toContain('fixed');
    await leave('mail');
    expect(heard.at(-1)).toContain('Mail: This field is required.');
  });

  it('does not say the errors again for a new language', async () => {
    const form = await mount({ ...options, errorDisplayMode: undefined });
    await form.validate();
    await sleep();
    const heard = watchSpeech();
    form.locale = 'es';
    await sleep();
    expect(heard).toEqual([]);
  });
});

describe('one announcement for each event', () => {
  const watched = async (options: object) => {
    const form = await mount({
      liveAnnouncements: { debounceMs: 0 },
      ...options,
    });
    await sleep();
    return { form, heard: watchSpeech() };
  };
  const alerts = (form: HTMLElement) =>
    form.shadowRoot!.querySelectorAll('[role="alert"]');

  it('reads a message of the form once when it arrives', async () => {
    const { form, heard } = await watched({});
    await form.setExternalErrors({ '': 'Declined' });
    await sleep();
    expect(heard).toEqual(['Declined']);
    expect(alerts(form)).toHaveLength(0);
  });

  it('reads once when it also takes the focus', async () => {
    const { form, heard } = await watched({});
    await form.setExternalErrors({ '': 'Declined' }, { focus: true });
    await sleep();
    expect(heard).toHaveLength(1);
    expect(heard[0]).toContain('Declined');
  });

  it('reads once after a submit the server refused', async () => {
    const { form, heard } = await watched({
      liveAnnouncements: { debounceMs: 0, strategy: 'full' },
      submitHandler: () => Promise.resolve({ errors: { '': 'Declined' } }),
    });
    await form.submit();
    await sleep(200);
    expect(heard).toHaveLength(1);
    expect(heard[0]).toContain('Declined');
  });
});

describe('clearErrors by source', () => {
  const check = async (send: (form: HTMLElement) => Promise<unknown>) => {
    const form = await mount();
    await send(form);
    await sleep();
    await form.setFieldError('mail', 'Mine');
    expect(form.getErrors()['name']).toEqual(['Taken']);
    await form.clearErrors({ source: 'server' });
    expect(form.getErrors()).toEqual({ mail: ['Mine'] });
  };

  it('takes off what setErrors set', () =>
    check((form) =>
      (form as Awaited<ReturnType<typeof mount>>).setErrors({ name: 'Taken' }),
    ));

  it('takes off what submitHandler returned', () =>
    check(async (element) => {
      const form = element as Awaited<ReturnType<typeof mount>>;
      form.submitHandler = () => Promise.resolve({ errors: { name: 'Taken' } });
      await form.submit();
      await updateSettled();
    }));
});

describe('the ring of an invalid field', () => {
  it('leaves the focus ring of the page alone', () => {
    const css = lightErrorStyles.cssText;
    const rings = css.split('}').filter((rule) => rule.includes('box-shadow'));
    for (const rule of rings) expect(rule).toContain(':not(:focus)');
  });
});
