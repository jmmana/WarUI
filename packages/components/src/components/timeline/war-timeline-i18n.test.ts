import { afterEach, expect, it } from 'vitest';
import './war-timeline.js';

afterEach(() => document.body.replaceChildren());

async function readBaselineTitle(language: string) {
  const timeline = document.createElement('war-timeline');
  Object.assign(timeline, {
    locale: language,
    spacing: 'proportional',
    events: [
      {
        id: 'a',
        title: 'Release',
        start: '2026-03-02',
        end: '2026-03-09',
        baseline: { start: '2026-03-01', end: '2026-03-05' },
      },
    ],
  });
  document.body.append(timeline);
  await new Promise((done) => setTimeout(done, 30));
  await timeline.updateComplete;
  return timeline
    .shadowRoot!.querySelector('[part="baseline"]')
    ?.getAttribute('title');
}

it('keeps the English baseline title', async () => {
  expect(await readBaselineTitle('en')).toBe('baseline');
});

it('writes the baseline title in Spanish', async () => {
  expect(await readBaselineTitle('es')).toBe('línea base');
});
