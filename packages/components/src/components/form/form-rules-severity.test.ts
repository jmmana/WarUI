// FORM-A03-F12: errors block, warnings and infos do not.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  createSubmitSpy,
  emitSubmit,
  getField,
  setTyped,
} from './war-form-test-kit.js';

const BOX = `<form><label for="v">Password</label><input id="v" name="v" />
  <button type="submit">Send</button></form>`;

const mount = (props: Partial<WarForm> = {}) =>
  createMounted(
    {
      validateOn: 'change',
      fields: {
        v: {
          rules: {
            required: true,
            minLength: { value: 8, severity: 'warning' },
            pattern: { regex: '.*\\d.*', description: 'with a digit' },
          },
        },
      },
      validators: {
        v: () => ({
          key: 'caps',
          message: 'Caps Lock is on',
          severity: 'info',
        }),
      },
      ...props,
    },
    BOX,
  );

const getNotes = () =>
  [...document.querySelectorAll('[data-war-severity]')].map(
    (n) => n.textContent,
  );

afterEach(() => vi.restoreAllMocks());

describe('FORM-A03-F12 severity', () => {
  it('keeps the three kinds apart and marks only errors invalid', async () => {
    const form = await mount();
    await setTyped('#v', 'a1');
    const state = form.getFieldState('v');
    expect(state.errors).toEqual([]);
    expect(state.warnings.map((w) => w.key)).toEqual(['minLength']);
    expect(state.infos.map((i) => i.key)).toEqual(['caps']);
    expect([state.invalid, form.valid, form.hasWarnings]).toEqual([
      false,
      true,
      true,
    ]);
    const input = getField('#v');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(getNotes()).toEqual([
      'Warning: Use at least 8 characters (2 now).',
      'Note: Caps Lock is on',
    ]);
    const line = document.querySelector('[data-war-note]')!;
    expect(input.getAttribute('aria-describedby')).toContain(line.id);
    await setTyped('#v', 'abc');
    expect(form.getFieldState('v').errors.map((e) => e.key)).toEqual([
      'pattern',
    ]);
    expect(form.getFieldState('v').warnings).toHaveLength(1);
    expect(form.valid).toBe(false);
  });

  it('sends with warnings, and asks first with confirmWarnings', async () => {
    const form = await mount();
    const sent = createSubmitSpy(form);
    await setTyped('#v', 'a1');
    await emitSubmit();
    expect(sent).toHaveBeenCalledTimes(1);
    const confirm = vi.fn(() => false);
    window.confirm = confirm;
    form.confirmWarnings = true;
    await emitSubmit();
    expect(sent).toHaveBeenCalledTimes(1);
    confirm.mockReturnValue(true);
    await emitSubmit();
    expect(sent).toHaveBeenCalledTimes(2);
  });

  it('takes its blocking severities from submitBlockingSeverities', async () => {
    const strict = await mount({
      submitBlockingSeverities: ['error', 'warning'],
    });
    await setTyped('#v', 'a1');
    expect(strict.valid).toBe(false);
    const none = await mount({ submitBlockingSeverities: [] });
    const sent = createSubmitSpy(none);
    await emitSubmit();
    expect(none.valid).toBe(true);
    expect(sent).toHaveBeenCalled();
    expect(getNotes()).toContain('Error: This field is required.');
    expect(getField('#v').hasAttribute('aria-invalid')).toBe(false);
  });
});
