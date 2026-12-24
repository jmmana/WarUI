// FORM-A03: the rules on values written from code.
import { describe, expect, it } from 'vitest';
import '../text-box/war-text-box.js';
import type { WarFormRules } from './form-rule-types.js';
import type { WarForm } from './war-form.js';
import { createMounted } from './war-form-test-kit.js';

const BOX = '<form><label>V <input name="v" /></label></form>';

const mount = (rules: WarFormRules, markup = BOX) =>
  createMounted({ fields: { v: { rules } }, validateOn: 'change' }, markup);

async function computeKeys(form: WarForm, value: unknown): Promise<string[]> {
  await form.setValue('v', value);
  await form.checkValidity();
  return form.getFieldState('v').errors.map((result) => result.key);
}

describe('FORM-A03 rules on values written from code', () => {
  it('updates the count with setValue and reset', async () => {
    const form = await mount({ maxLength: 5 });
    await form.setValue('v', 'abcdef');
    const hint = () => document.querySelector('[data-war-hint]')!.textContent;
    expect(hint()).toBe('6 / 5');
    await form.reset();
    expect(hint()).toBe('0 / 5');
  });

  it('is not misled by the message of a check that was replaced', async () => {
    const form = await mount(
      { email: true },
      '<form><war-text-box name="v" label="E"></war-text-box></form>',
    );
    expect(await computeKeys(form, 'ana@@x')).toEqual(['email']);
    expect(await computeKeys(form, ' ana@example.com ')).toEqual([]);
  });
});
