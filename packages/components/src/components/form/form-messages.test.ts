// FORM-A03-F13: where a message comes from, and its language.
import '../../locales/es.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createMounted,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const BOX = `<form><input name="v" aria-label="v" /></form>`;

afterEach(() => {
  setDevMode(false);
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('message templates', () => {
  it('takes the rule, then the map, then the resolver, then its own', async () => {
    const resolve = () => 'resolver {min}';
    const form = await createMounted(
      {
        validateOn: 'change',
        fields: { v: { rules: { minLength: { value: 3, message: 'rule' } } } },
        messages: { v: { minLength: 'map' } },
        messageResolver: resolve,
      },
      BOX,
    );
    const read = async (text: string) => {
      await setTyped('[name="v"]', text);
      return getLines()[0];
    };
    expect(await read('a')).toBe('rule');
    form.fields = { v: { rules: { minLength: 3 } } };
    await form.updateComplete;
    expect(await read('ab')).toBe('map');
    form.messages = {};
    await form.updateComplete;
    expect(await read('a')).toBe('resolver 3');
    delete form.messageResolver;
    expect(await read('ab')).toContain('at least 3');
    form.messages = { minLength: 'by rule key' };
    await form.updateComplete;
    expect(await read('a')).toBe('by rule key');
  });

  it('writes parameters as the language does, and a new one on the spot', async () => {
    const check = vi.fn(() => null);
    const form = await createMounted(
      {
        locale: 'en',
        validateOn: 'change',
        fields: { v: { rules: { min: 1500.5 } } },
        validators: { v: check },
      },
      BOX,
    );
    await setTyped('[name="v"]', '2');
    expect(getLines()[0]).toContain('1,500.5');
    const spoken = vi.fn();
    form.addEventListener('war-form-field-validated', spoken);
    form.locale = 'es';
    form.requestUpdate();
    await updateSettled();
    expect(getLines()[0]).toMatch(/1500,5.*o más/);
    expect(form.getFieldState('v').errors[0]!.message).toBe(getLines()[0]);
    expect(spoken).not.toHaveBeenCalled();
  });

  it('takes a function, keeps HTML as text and names a missing key', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const form = await createMounted(
      {
        validateOn: 'change',
        fields: {
          v: {
            rules: {
              maxLength: {
                value: 1,
                message: ({ actual }) =>
                  new Intl.PluralRules('en').select(Number(actual)) === 'one'
                    ? '<b>one</b>'
                    : '<b>many</b>',
              },
            },
          },
        },
      },
      BOX,
    );
    await setTyped('[name="v"]', 'abc');
    expect(getLines()).toEqual(['<b>many</b>']);
    expect(document.querySelector('[data-war-error] b')).toBeNull();
    form.fields = {};
    form.validators = { v: () => ({ key: 'taken' }) };
    await form.updateComplete;
    await setTyped('[name="v"]', 'abcd');
    expect(getLines()).toEqual(['taken']);
    expect(warn.mock.calls.join()).toContain('no message for "taken"');
  });
});
