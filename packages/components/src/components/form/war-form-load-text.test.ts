import { afterEach, describe, expect, it } from 'vitest';
import '../../locales/es.js';
import { createMounted } from './war-form-test-kit.js';

/** The message shown when the form code cannot load. */
const getText = async (lang: string) => {
  const form = await createMounted({}, '<input name="a">', `lang="${lang}"`);
  Object.assign(form, { hasFailed: true });
  await form.updateComplete;
  return form.shadowRoot!.querySelector('[part="load-error"]')!.textContent;
};

describe('war-form load error texts', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('says it in the language of the page, else in English', async () => {
    expect(await getText('en')).toContain('Form checks could not be loaded.');
    expect(await getText('es')).not.toContain('Form checks');
    expect(await getText('es')).not.toContain('formLoadError');
    expect(await getText('de')).toContain('Retry');
  });
});
