import { es } from '@warlockcode/warui-core/i18n/messages/copy-button';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-copy-button.js';

afterEach(() => document.body.replaceChildren());

async function readDataState(language: string) {
  const button = document.createElement('war-copy-button');
  button.lang = language;
  button.partial = true;
  button.value = 'a';
  document.body.append(button);
  await button.updateComplete;
  return button.shadowRoot!.textContent;
}

it('keeps the English data state text', async () => {
  expect(await readDataState('en')).toContain('Partial data loaded');
});

it('writes the data state text in Spanish', async () => {
  registerMessages('copy-button', 'es', es);
  expect(await readDataState('es')).toContain('Datos cargados parcialmente');
});
