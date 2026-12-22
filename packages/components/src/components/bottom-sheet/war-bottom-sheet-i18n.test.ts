import { es } from '@warlockcode/warui-core/i18n/messages/bottomSheet';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './full.js';

afterEach(() => document.body.replaceChildren());

async function readActions(language: string) {
  document.body.innerHTML = `<war-bottom-sheet lang="${language}" preset="confirm" heading="Delete"></war-bottom-sheet>`;
  const sheet = document.querySelector('war-bottom-sheet')!;
  sheet.open = true;
  await new Promise((done) => setTimeout(done, 30));
  await sheet.updateComplete;
  return [...sheet.shadowRoot!.querySelectorAll('[data-action]')].map((node) =>
    node.textContent.trim(),
  );
}

it('keeps the English preset actions', async () => {
  expect(await readActions('en')).toEqual(['Cancel', 'Confirm']);
});

it('writes the preset actions in Spanish', async () => {
  registerMessages('bottomSheet', 'es', es);
  expect(await readActions('es')).toEqual(['Cancelar', 'Confirmar']);
});
