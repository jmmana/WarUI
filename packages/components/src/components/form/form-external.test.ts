import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const markup = `<form>
<input name="email" id="email" value="a@b.co">
<input name="address.zip" id="zip" value="1">
<input name="guests[0].mail" id="guest" value="g">
<input name="nick" id="nick" value="n">
<button type="submit">Send</button></form>`;

describe('war-form external errors', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    setDevMode(false);
  });

  it('maps paths, keeps severity and sends unknown ones to the form', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setDevMode(true);
    const form = await createMounted({}, markup);
    await form.setExternalErrors({
      email: 'Taken.',
      'address.zip': { message: 'Old code.', severity: 'warning' },
      'guests[0].mail': ['Bad.', 'Bad.'],
      nowhere: 'Lost.',
      '': 'All wrong.',
    });
    expect(form.getErrors()).toEqual({
      email: ['Taken.'],
      'guests[0].mail': ['Bad.'],
      '': ['Lost.', 'All wrong.'],
    });
    expect(form.getFieldState('address.zip').warnings).toMatchObject([
      { message: 'Old code.' },
    ]);
    expect(form.querySelector('#email')!.getAttribute('aria-invalid')).toBe(
      'true',
    );
    expect(
      form.querySelector('#email')!.getAttribute('aria-describedby'),
    ).toBeTruthy();
    expect(warn.mock.calls.flat().join(' ')).toContain('nowhere');
    expect(form.valid).toBe(false);
  });

  it('adds to what the rules say without repeating it', async () => {
    const form = await createMounted(
      { fields: { nick: { validationStrategy: 'all' } } },
      markup,
    );
    form.validators = { nick: () => 'Too short.' };
    await form.validate();
    await form.setExternalErrors({ nick: ['Too short.', 'Taken.'] });
    expect(form.getErrors()['nick']).toEqual(['Too short.', 'Taken.']);
  });

  it('honors the clear policy of each field', async () => {
    const form = await createMounted(
      {
        fields: {
          'address.zip': { externalErrorClearOn: 'manual' },
          nick: { externalErrorClearOn: 'revalidate' },
        },
      },
      markup,
    );
    const all = { email: 'E.', 'address.zip': 'Z.', nick: 'N.' };
    await form.setExternalErrors(all);
    await setTyped('#email', 'c@d.co');
    await setTyped('#zip', '2');
    await setTyped('#nick', 'm');
    expect(Object.keys(form.getErrors())).toEqual(['address.zip', 'nick']);
    await form.validateField('nick');
    expect(Object.keys(form.getErrors())).toEqual(['address.zip']);
    await form.clearExternalErrors('email');
    expect(Object.keys(form.getErrors())).toEqual(['address.zip']);
    await form.clearExternalErrors();
    expect(form.getErrors()).toEqual({});
  });

  it('drops an answer about a value edited since it was sent', async () => {
    let answer: (value: unknown) => void = () => {};
    const form = await createMounted(
      {
        onSubmit: () => new Promise((done) => (answer = done)),
      },
      markup,
    );
    await emitSubmit();
    await setTyped('#email', 'new@b.co');
    answer({ errors: { email: 'Taken.', nick: 'No.' } });
    await updateSettled();
    expect(Object.keys(form.getErrors())).toEqual(['nick']);
    expect(document.activeElement?.id).toBe('nick');
  });
});
