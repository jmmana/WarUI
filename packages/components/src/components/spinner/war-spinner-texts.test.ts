import { afterEach, expect, it } from 'vitest';
import './war-spinner.js';

afterEach(() => document.body.replaceChildren());

async function readStageAndRetry(language: string) {
  const spinner = document.createElement('war-spinner');
  spinner.lang = language;
  spinner.stages = ['load', 'save'];
  spinner.currentStage = 'save';
  document.body.append(spinner);
  await spinner.updateComplete;
  const message = spinner.shadowRoot!.querySelector('[part="message"]');
  return [message?.textContent?.trim(), spinner.strings.retryLabel];
}

it('keeps the English texts', async () => {
  expect(await readStageAndRetry('en')).toEqual(['save (2 of 2)', 'Retry']);
});

it('writes the texts in Spanish', async () => {
  expect(await readStageAndRetry('es')).toEqual([
    'save (2 de 2)',
    'Reintentar',
  ]);
});

it.each([
  ['bdi', 'Cargando', {}],
  [
    '[part="message"]',
    'save (2 de 2)',
    { stages: ['load', 'save'], currentStage: 'save' },
  ],
  ['[part="retry"]', 'Reintentar', { outcome: 'error', retryable: true }],
  ['[part="alert"]', 'Error', { outcome: 'error', retryable: true }],
])('shows %s in Spanish as %s', async (selector, expected, props) => {
  const spinner = document.createElement('war-spinner');
  spinner.lang = 'es';
  Object.assign(spinner, { outcomeDuration: 0, ...props });
  document.body.append(spinner);
  await spinner.updateComplete;
  await new Promise((done) => setTimeout(done, 30));
  const node = spinner.shadowRoot!.querySelector(selector);
  expect(node?.textContent?.trim()).toBe(expected);
});
