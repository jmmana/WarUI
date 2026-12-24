import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import '../text-box/war-text-box.js';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const isBusiness = ({ getValue }: { getValue: (path: string) => unknown }) =>
  getValue('account') === 'business';

const markup = `<form><input name="account" id="account" value="personal">
<input name="vat" id="vat"></form>`;

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
};

async function mount(vat: Record<string, unknown>, extra = {}) {
  const form = await createMounted({ fields: { vat }, ...extra }, markup);
  await updateSettled();
  return form;
}

describe('war-form conditional rules', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    setDevMode(false);
  });

  const required = { rules: { required: { when: isBusiness } } };

  it('turns a rule on and off with the field it reads', async () => {
    const form = await mount(required);
    const vat = form.querySelector('#vat')!;
    expect(vat.hasAttribute('aria-required')).toBe(false);
    expect(form.getFieldState('vat').activeRules).toEqual([]);
    await emitSubmit();
    await settle();
    expect(form.getFieldState('vat').error).toBeUndefined();

    await setTyped('#account', 'business');
    await settle();
    expect(vat.getAttribute('aria-required')).toBe('true');
    expect(form.getFieldState('vat').activeRules).toEqual(['required']);
    expect(form.getFieldState('vat').error).toBeTruthy();

    await setTyped('#account', 'personal');
    await settle();
    expect(vat.hasAttribute('aria-required')).toBe(false);
    expect(form.getFieldState('vat').error).toBeUndefined();
    expect(form.valid).toBe(true);
  });

  it('follows a value written by code', async () => {
    const form = await mount(required);
    await form.setValue('account', 'business');
    const vat = form.querySelector('#vat')!;
    expect(vat.getAttribute('aria-required')).toBe('true');
  });

  it('reads the own field, and keeps a rule whose when throws', async () => {
    const form = await mount({
      rules: {
        minLength: {
          value: 5,
          when: ({ getValue }: { getValue: (path: string) => unknown }) =>
            String(getValue('vat')).startsWith('CO'),
        },
      },
    });
    await setTyped('#vat', 'CO1');
    await emitSubmit();
    await settle();
    expect(form.getFieldState('vat').error).toBeTruthy();
    await setTyped('#vat', 'X1');
    await settle();
    expect(form.getFieldState('vat').error).toBeUndefined();

    const spy = vi.fn<(event: Event) => void>();
    form.addEventListener('war-form-validator-error', spy);
    form.fields = {
      vat: {
        rules: {
          required: {
            when: () => {
              throw new Error('broken');
            },
          },
        },
      },
    };
    await setTyped('#vat', '');
    await emitSubmit();
    await settle();
    expect(form.getFieldState('vat').error).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

  it('asks a validator only while its when is true', async () => {
    const check = Object.assign(() => 'Unknown number.', { when: isBusiness });
    const form = await mount({}, { validators: { vat: check } });
    await emitSubmit();
    await settle();
    expect(form.getFieldState('vat').error).toBeUndefined();
    await setTyped('#account', 'business');
    await emitSubmit();
    await settle();
    expect(form.getFieldState('vat').error).toBe('Unknown number.');
    await setTyped('#account', 'personal');
    await settle();
    expect(form.getFieldState('vat').error).toBeUndefined();
  });

  it('cancels the async check that went off, however fast it toggles', async () => {
    const signals: AbortSignal[] = [];
    const ask = Object.assign(
      (_: unknown, __: unknown, signal: AbortSignal) => {
        signals.push(signal);
        return new Promise(() => {});
      },
      { when: isBusiness },
    );
    const form = await mount(
      {},
      {
        asyncValidators: { vat: ask },
        validateOn: 'change',
      },
    );
    for (let at = 0; at < 3; at++) {
      await setTyped('#account', 'business');
      await setTyped('#vat', `CO${at}`);
      await setTyped('#account', 'personal');
      await settle();
    }
    expect(signals.length).toBeGreaterThan(0);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
    expect(form.pending).toBe(false);
    expect(form.getFieldState('vat').pending).toBe(false);
  });

  it('marks a WarUI field and takes its error away with the mark', async () => {
    const form = await createMounted(
      { fields: { vat: required.rules && required } },
      `<form><input name="account" id="account" value="business">
<war-text-box id="vat" name="vat" label="VAT number"></war-text-box></form>`,
    );
    await updateSettled();
    const vat = form.querySelector('war-text-box')!;
    expect(vat.required).toBe(true);
    await emitSubmit();
    await settle();
    expect(form.getFieldState('vat').error).toBeTruthy();
    await setTyped('#account', 'personal');
    await settle();
    await settle();
    expect(vat.required).toBe(false);
    expect(form.getFieldState('vat').error).toBeUndefined();
    expect(form.valid).toBe(true);
  });
});
