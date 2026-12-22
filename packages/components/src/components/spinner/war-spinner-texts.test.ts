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
  return [spinner.stageInfo?.text, spinner.strings.retryLabel];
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
