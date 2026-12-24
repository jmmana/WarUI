import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<label>Name <input name="name" id="name"></label>
  <label>Mail <input name="mail" id="mail"></label>`;
const req = { rules: { required: true } };
const fields = { name: req, mail: req };
const sleep = (ms = 40) => new Promise((done) => setTimeout(done, ms));
const input = (id: string) => document.getElementById(id) as HTMLInputElement;
const mount = (options: object = {}) =>
  createMounted({ fields, ...options } as never, MARKUP);
const submit = async (form: Awaited<ReturnType<typeof mount>>) => {
  await form.submit();
  await updateSettled();
  await sleep();
};
const links = (form: HTMLElement) =>
  form.shadowRoot!.querySelectorAll('.summary a');
const lines = (form: HTMLElement) =>
  [...form.shadowRoot!.querySelectorAll('.summary li')].map((line) =>
    line.textContent.trim(),
  );

afterEach(() => (document.body.innerHTML = ''));

describe('FORM-A05-F08 summary options', () => {
  it('writes the title of the page and one line per field', async () => {
    const form = await mount({
      fields: { name: { rules: { minLength: 3, pattern: '[0-9]+' } } },
      validationStrategy: 'all',
      errorSummary: { title: '{count} to fix', perField: 'first' },
    });
    await setTyped('#name', 'a');
    await submit(form);
    expect(form.shadowRoot!.querySelector('h2')!.textContent.trim()).toBe(
      '1 to fix',
    );
    expect(lines(form)).toHaveLength(1);
    expect(form.formState.errorCount).toBe(1);
  });

  it('waits for a submit with showOn submit', async () => {
    const form = await mount({ errorSummary: { showOn: 'submit' } });
    await form.validate();
    await updateSettled();
    expect(lines(form)).toHaveLength(0);
    await submit(form);
    expect(lines(form)).toHaveLength(2);
  });

  it('gives the focus to a field when it goes away with it', async () => {
    const form = await mount({ errorSummary: true, errorFocus: 'summary' });
    await submit(form);
    (links(form)[0] as HTMLElement).focus();
    await form.setValues({ name: 'a', mail: 'b' });
    await form.validate();
    await updateSettled();
    await sleep();
    expect(document.activeElement).toBe(input('name'));
  });
});

describe('FORM-A05-F09 links', () => {
  it('writes text without linkItems', async () => {
    const form = await mount({ errorSummary: { linkItems: false } });
    await submit(form);
    expect(links(form)).toHaveLength(0);
    expect(lines(form)[0]).toContain('Name');
  });

  it('puts the id in the address when asked, and scrolls with room', async () => {
    const form = await mount({
      errorSummary: { updateHash: true },
      scrollOffset: 80,
    });
    await submit(form);
    (links(form)[1] as HTMLElement).click();
    expect(location.hash).toBe('#mail');
    expect(input('mail').style.scrollMarginBlockStart).toBe('80px');
    history.replaceState(null, '', location.pathname);
  });
});

describe('FORM-A05-F10 focus after a stopped submit', () => {
  it('can be cancelled by the invalid event', async () => {
    const form = await mount();
    form.addEventListener('war-form-invalid', (event) =>
      event.preventDefault(),
    );
    await submit(form);
    expect(document.activeElement).toBe(document.body);
  });

  it('passes over a disabled field', async () => {
    const form = await mount({ validateDisabled: true });
    input('name').disabled = true;
    await submit(form);
    expect(document.activeElement).toBe(input('mail'));
  });
});

describe('FORM-A05 gaps', () => {
  it('passes over a field that is not drawn', async () => {
    const form = await mount();
    input('name').style.display = 'none';
    await submit(form);
    expect(document.activeElement).toBe(input('mail'));
  });

  it("titles the page's own summary too", async () => {
    const form = await createMounted(
      { fields, errorSummary: { title: '{count} to fix' } },
      `${MARKUP}<war-form-error-summary></war-form-error-summary>`,
    );
    await submit(form);
    const own = form.querySelector('war-form-error-summary')!;
    const title = own.shadowRoot!.querySelector('h2')!.textContent.trim();
    expect(title).toBe('2 to fix');
  });

  it('keeps the source of a server message', async () => {
    const form = await mount();
    await form.setExternalErrors({ name: 'Taken' });
    expect(form.getFieldState('name').errors[0]!.key).toBe('external');
  });

  it('does not read the errors again for a new language', async () => {
    const form = await mount({ liveAnnouncements: { debounceMs: 0 } });
    await submit(form);
    const polite = document.querySelector('[data-war-live-region="polite"]')!;
    const loud = document.querySelector('[data-war-live-region="assertive"]')!;
    const heard = [polite.textContent, loud.textContent];
    form.locale = 'es';
    await sleep();
    expect([polite.textContent, loud.textContent]).toEqual(heard);
  });
});

describe('FORM-A05-F11 what is read', () => {
  const region = (kind: string) =>
    document.querySelector(`[data-war-live-region="${kind}"]`)!;

  it('reads a text of the page, also when errors are kept quiet', async () => {
    const form = await mount({
      liveAnnouncements: { enabled: false, debounceMs: 0 },
    });
    await submit(form);
    expect(region('assertive').textContent).toBe('');
    await form.announce('Saved');
    await sleep();
    expect(region('polite').textContent).toBe('Saved');
  });

  it('reads the errors with the politeness of the page', async () => {
    const form = await mount({
      liveAnnouncements: { politeness: 'polite', debounceMs: 0 },
    });
    await submit(form);
    expect(region('polite').textContent).toContain('2');
  });
});

describe('FORM-A05-F13 messages set by code', () => {
  it('sets, asks and clears, telling once per batch', async () => {
    const form = await mount();
    const changed = vi.fn();
    form.addEventListener('war-form-errors-change', changed);
    await Promise.all([
      form.setFieldError('name', 'Taken'),
      form.setFieldError('mail', { message: 'Bounced', key: 'mx' }),
    ]);
    await sleep();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(form.hasErrors()).toBe(true);
    expect(form.hasErrors('mail')).toBe(true);
    expect(form.getFieldState('name').errors[0]!.key).toBe('manual');
    expect(Object.isFrozen(form.getErrors())).toBe(true);
    await form.clearFieldError('name');
    expect(form.hasErrors('name')).toBe(false);
    expect(form.hasErrors()).toBe(true);
  });

  it('says of the whole form what has no field', async () => {
    const form = await mount();
    await form.setFieldError('nowhere', 'Lost');
    expect(form.getErrors()['']).toEqual(['Lost']);
  });

  it('lets a handler clear without looping', async () => {
    const form = await mount();
    const changed = vi.fn(() => void form.clearErrors());
    form.addEventListener('war-form-errors-change', changed);
    await form.setFieldError('name', 'Taken');
    await sleep();
    expect(changed).toHaveBeenCalledTimes(2);
    expect(form.hasErrors()).toBe(false);
  });
});
