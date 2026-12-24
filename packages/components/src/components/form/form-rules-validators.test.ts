// FORM-A03-F07: custom validators that answer with results.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarForm } from './war-form.js';
import { createMounted, getField } from './war-form-test-kit.js';

const BOX = `<form><label for="v">Value</label><input id="v" name="v" /></form>`;

const mountValidators = (validators: WarForm['validators']) =>
  createMounted({ validators, initialValues: { other: { n: 1 } } }, BOX);

async function computeKeys(form: WarForm, value: unknown): Promise<string[]> {
  await form.setValue('v', value);
  await form.checkValidity();
  return form.getFieldState('v').errors.map((result) => result.key);
}

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
});

describe('FORM-A03-F07 custom validators', () => {
  it('takes nothing, one result or several, and reads other fields', async () => {
    let seen: unknown;
    const form = await mountValidators({
      v: (value, context) => {
        seen = [
          context.field,
          context.getValue('other.n'),
          Object.isFrozen(context.values),
        ];
        if (value === 'two')
          return [
            { key: 'a', message: 'A' },
            { key: 'b', message: 'B', params: { n: 2 } },
          ];
        return value === 'one' ? { key: 'coupon', message: 'Bad code' } : null;
      },
    });
    expect(await computeKeys(form, 'ok')).toEqual([]);
    expect(await computeKeys(form, 'one')).toEqual(['coupon']);
    expect(await computeKeys(form, 'two')).toEqual(['a', 'b']);
    expect(seen).toEqual(['v', 1, true]);
    expect(getField('#v').getAttribute('aria-describedby')).toBeTruthy();
  });

  it('turns a throw into validatorError, and warns about promises and slow ones', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let failure: unknown;
    const form = await mountValidators({
      v: (value) => {
        if (value === 'boom') throw new Error('boom');
        if (value === 'later') return Promise.resolve('Later');
        for (
          const end = performance.now() + 20;
          value === 'slow' && performance.now() < end;
        );
        return undefined;
      },
    });
    form.addEventListener('war-form-validator-error', (event) => {
      failure = (event as CustomEvent<{ error: Error }>).detail.error.message;
    });
    expect(await computeKeys(form, 'boom')).toEqual(['validatorError']);
    expect(failure).toBe('boom');
    expect(await computeKeys(form, 'later')).toEqual(['custom']);
    await computeKeys(form, 'slow');
    const said = warn.mock.calls.flat().join();
    expect(said).toContain('returned a promise');
    expect(said).toContain('more than 16 ms');
  });
});
