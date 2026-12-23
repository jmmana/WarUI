// FORM-A03: the built-in rules of `fields[path].rules` and custom validators.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { isEmail, getUrlProblem } from './form-rules-format.js';
import type { WarFormRules } from './form-rule-types.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const BOX = `<form><label for="v">Value</label><input id="v" name="v" /></form>`;

const mountRules = (
  rules: WarFormRules,
  markup = BOX,
  props: Partial<WarForm> = {},
) =>
  createMounted(
    { fields: { v: { rules } }, validateOn: 'change', ...props },
    markup,
  );

/** Sets the value and checks it; returns the keys of what is wrong. */
async function computeKeys(form: WarForm, value: unknown): Promise<string[]> {
  await form.setValue('v', value);
  await form.checkValidity();
  return form.getFieldState('v').errors.map((result) => result.key);
}

const getMessage = (form: WarForm, path = 'v') =>
  form.getFieldState(path).error;

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
});

describe('FORM-A03-F01 required', () => {
  it('counts empty text, null, undefined and an empty list as empty, not 0 or false', async () => {
    const form = await mountRules({ required: true });
    for (const empty of ['', null, undefined, []])
      expect(await computeKeys(form, empty)).toEqual(['required']);
    for (const full of ['a', '  ', 0, false])
      expect(await computeKeys(form, full)).toEqual([]);
    expect(form.getFieldState('v').invalid).toBe(false);
  });

  it('trims with trimWhitespace and takes a custom message', async () => {
    const form = await mountRules({
      required: { trimWhitespace: true, message: 'Tell us' },
    });
    expect(await computeKeys(form, '   ')).toEqual(['required']);
    expect(getMessage(form)).toBe('Tell us');
    expect(form.getFieldState('v').invalid).toBe(true);
    expect(getField('#v').getAttribute('aria-invalid')).toBe('true');
  });

  it('refuses an unticked checkbox and an unchosen select', async () => {
    const markup = `<form><label><input type="checkbox" name="ok" /> I agree</label>
      <label>Plan <select name="plan"><option value="">Choose</option><option>a</option></select></label></form>`;
    const rules = { required: true };
    const form = await createMounted(
      { fields: { ok: { rules }, plan: { rules } } },
      markup,
    );
    expect(await form.checkValidity()).toBe(false);
    expect(getMessage(form, 'ok')).toBe('This field is required.');
    expect(getMessage(form, 'plan')).toBe('This field is required.');
    getField('[name="ok"]').click();
    await updateSettled();
    expect(form.getFieldState('ok').invalid).toBe(false);
  });

  it('sets aria-required, and clears the error when the rule is removed', async () => {
    const form = await mountRules({ required: true });
    const input = getField('#v');
    expect(input.getAttribute('aria-required')).toBe('true');
    await form.checkValidity();
    expect(getMessage(form)).toBeDefined();
    form.fields = {};
    await updateSettled();
    expect(getMessage(form)).toBeUndefined();
    expect(input.hasAttribute('aria-required')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('skips a disabled field and tells each field it checked', async () => {
    const form = await mountRules({ required: true });
    const seen: unknown[] = [];
    form.addEventListener('war-form-field-validated', (event) =>
      seen.push(
        (event as CustomEvent<{ path: string; valid: boolean }>).detail.valid,
      ),
    );
    await form.checkValidity();
    getField('#v').disabled = true;
    expect(await form.checkValidity()).toBe(true);
    expect(seen).toContain(false);
  });
});

describe('FORM-A03-F02 length', () => {
  it('has a key per limit and puts min, max and actual in the message', async () => {
    const form = await mountRules({ minLength: 3, maxLength: 5 });
    expect(await computeKeys(form, 'ab')).toEqual(['minLength']);
    expect(getMessage(form)).toBe('Use at least 3 characters (2 now).');
    expect(await computeKeys(form, 'abcdef')).toEqual(['maxLength']);
    expect(getMessage(form)).toBe('Use no more than 5 characters (6 now).');
    expect(form.getFieldState('v').errors[0]!.params).toEqual({
      min: 3,
      max: 5,
      actual: 6,
    });
    expect(await computeKeys(form, '')).toEqual([]);
    expect(await computeKeys(form, 1234567)).toEqual(['maxLength']);
  });

  it('counts graphemes, list items and, when told, the empty value', async () => {
    const family = '👨‍👩‍👧';
    const graphemes = await mountRules({
      maxLength: 1,
      length: { countMode: 'graphemes' },
    });
    expect(await computeKeys(graphemes, family)).toEqual([]);
    expect(await computeKeys(graphemes, 'é')).toEqual([]);
    const units = await mountRules({ maxLength: 1 });
    expect(await computeKeys(units, family)).toEqual(['maxLength']);
    const list = await mountRules({
      minLength: 2,
      length: { skipEmpty: false },
    });
    expect(await computeKeys(list, ['a'])).toEqual(['minLength']);
    expect(await computeKeys(list, '')).toEqual(['minLength']);
  });

  it('shows the count beside the field, linked, and warns about crossed limits', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const form = await mountRules({ minLength: 2, maxLength: 9 });
    const input = getField('#v');
    await setTyped('#v', 'abc');
    const hint = document.querySelector('[data-war-hint]')!;
    expect(hint.textContent).toBe('3 / 9');
    expect(input.getAttribute('aria-describedby')).toContain(hint.id);
    form.fields = { v: { rules: { minLength: 9, maxLength: 2 } } };
    await computeKeys(form, 'abc');
    expect(warn.mock.calls.flat().join()).toContain('greater than maxLength');
  });
});

describe('FORM-A03-F03 pattern', () => {
  it('matches the whole value, whatever the flags, and names the format', async () => {
    const form = await mountRules({
      pattern: { regex: /\d{5}/g, description: '5 digits' },
    });
    for (let turn = 0; turn < 3; turn++) {
      expect(await computeKeys(form, '12345')).toEqual([]);
      expect(await computeKeys(form, 'a12345')).toEqual(['pattern']);
    }
    expect(getMessage(form)).toBe('Use this format: 5 digits.');
    expect(document.querySelector('[data-war-hint]')!.textContent).toBe(
      '5 digits',
    );
    expect(await computeKeys(form, '')).toEqual([]);
  });

  it('can match a part, reads Unicode escapes and reports a broken regex in the console', async () => {
    const part = await mountRules({
      pattern: { regex: '\\p{Lu}', fullMatch: false },
    });
    expect(await computeKeys(part, 'aÉ')).toEqual([]);
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = await mountRules({ pattern: '(' });
    expect(await computeKeys(broken, 'x')).toEqual([]);
    expect(error).toHaveBeenCalled();
  });
});

describe('FORM-A03-F04 range', () => {
  const NUMBER = `<form><label for="v">Party</label><input id="v" name="v" type="number" /></form>`;

  it('accepts inclusive limits, refuses exclusive ones, and sets min and max', async () => {
    const form = await mountRules({ min: 1, max: 12 }, NUMBER);
    expect(await computeKeys(form, 1)).toEqual([]);
    expect(await computeKeys(form, 12)).toEqual([]);
    expect(await computeKeys(form, 0)).toEqual(['min']);
    expect(getMessage(form)).toBe('Use a value between 1 and 12.');
    expect(getField('#v').getAttribute('max')).toBe('12');
    const open = await mountRules(
      { min: 1, max: 12, range: { exclusive: true } },
      NUMBER,
    );
    expect(await computeKeys(open, 1)).toEqual(['min']);
    expect(await computeKeys(open, 12)).toEqual(['max']);
  });

  it('reads locale numbers, float edges and functions, and says invalidType apart', async () => {
    const form = await mountRules({ max: () => 0.3 });
    expect(await computeKeys(form, 0.1 + 0.2)).toEqual([]);
    expect(await computeKeys(form, 'ten')).toEqual(['invalidType']);
    const german = await createMounted(
      { fields: { v: { rules: { max: 1000 } } } },
      BOX,
      'lang="de"',
    );
    expect(await computeKeys(german, '1.000,5')).toEqual(['max']);
  });

  it('compares dates as days', async () => {
    const day = new Date(2026, 4, 10, 23, 59);
    const form = await mountRules({ min: day, max: '2026-05-20' });
    expect(await computeKeys(form, '2026-05-10')).toEqual([]);
    expect(await computeKeys(form, '2026-05-20T23:00')).toEqual([]);
    expect(await computeKeys(form, '2026-05-09')).toEqual(['min']);
    expect(await computeKeys(form, '2026-05-21')).toEqual(['max']);
    expect(await computeKeys(form, '2026-02-30')).toEqual(['invalidType']);
  });
});

describe('FORM-A03-F05 email and url', () => {
  it('passes the published list of addresses', () => {
    const good = [
      'ana@example.com',
      'ana+news@ex.co',
      'a.b@[192.168.0.1]',
      'x@sub.example.org',
    ];
    const bad = [
      'ana@@example.com',
      'ana',
      '@ex.com',
      'ana@localhost',
      'a..b@ex.com',
      'ana@ex.com.',
      `${'a'.repeat(65)}@ex.com`,
      'ana@-ex.com',
      'ána@ex.com',
    ];
    for (const text of good)
      expect([text, isEmail(text, false)]).toEqual([text, true]);
    for (const text of bad)
      expect([text, isEmail(text, false)]).toEqual([text, false]);
    expect(isEmail('ána@bücher.de', true)).toBe(true);
  });

  it('judges addresses by shape, protocol and top domain', () => {
    expect(getUrlProblem('HTTPS://Example.com/a')).toBeUndefined();
    expect(getUrlProblem('https://example.com./')).toBeUndefined();
    expect(getUrlProblem('http://[::1]/')).toBeUndefined();
    expect(getUrlProblem('htp:/site')).toBe('protocol');
    expect(getUrlProblem('http:/site.com')).toBe('format');
    expect(getUrlProblem('javascript:alert(1)', ['javascript'])).toBe(
      'protocol',
    );
    expect(getUrlProblem('http://localhost')).toBe('format');
    expect(getUrlProblem('http://localhost', ['http'], false)).toBeUndefined();
    expect(getUrlProblem('http://example.com', ['https'])).toBe('protocol');
  });

  it('trims, and gives the protocol detail', async () => {
    const form = await mountRules({ url: { protocols: ['https'] } });
    expect(await computeKeys(form, '  https://example.com  ')).toEqual([]);
    expect(await computeKeys(form, 'http://example.com')).toEqual(['url']);
    expect(form.getFieldState('v').errors[0]!.params!['detail']).toBe(
      'protocol',
    );
    const mail = await mountRules(
      { email: { allowInternational: true } },
      `<form><label for="v">Mail</label><input id="v" name="v" type="email" /></form>`,
    );
    expect(await computeKeys(mail, ' ana@example.com ')).toEqual([]);
    expect(await computeKeys(mail, 'ana@@x')).toEqual(['email']);
    expect(getMessage(mail)).toBe(
      'Enter an email address like name@example.com.',
    );
  });
});
