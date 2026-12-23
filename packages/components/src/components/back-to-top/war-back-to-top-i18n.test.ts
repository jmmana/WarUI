import { es } from '@warlockcode/warui-core/i18n/messages/back-to-top';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-back-to-top.js';
import type { WarBackToTop } from './war-back-to-top.js';

afterEach(() => document.body.replaceChildren());

async function readState(language: string) {
  document.body.innerHTML = `<war-back-to-top lang="${language}"></war-back-to-top>`;
  const button = document.querySelector<WarBackToTop>('war-back-to-top')!;
  await button.updateComplete;
  button.reportError('render', new Error('boom'));
  await new Promise((done) => setTimeout(done, 10));
  await button.updateComplete;
  return [
    button.shadowRoot!.querySelector('[part="state-message"]')!.textContent,
    button.shadowRoot!.querySelector('[part="retry"]')!.textContent,
  ];
}

it('keeps the English texts', async () => {
  expect(await readState('en')).toEqual(['Error: boom', 'Retry']);
});

it('writes the texts in Spanish', async () => {
  registerMessages('back-to-top', 'es', es);
  expect(await readState('es')).toEqual(['Error: boom', 'Reintentar']);
});
