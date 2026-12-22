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

async function addSpanishTimeline() {
  const timeline = document.createElement('war-timeline');
  Object.assign(timeline, {
    locale: 'es',
    commentable: true,
    editable: true,
    deletable: true,
    value: 'a',
    events: [{ id: 'a', title: 'Entrega', start: '2026-03-02' }],
  });
  document.body.append(timeline);
  await timeline.updateComplete;
  return timeline;
}

async function addComment(timeline: Element & { updateComplete: unknown }) {
  const form = timeline.shadowRoot!.querySelector<HTMLFormElement>(
    '[part="comments"] form',
  )!;
  form.querySelector('input')!.value = 'hola';
  form.dispatchEvent(new Event('submit', { cancelable: true }));
  await timeline.updateComplete;
}

it.each([
  ['[part="base"]', 'aria-label', 'Línea de tiempo'],
  ['[part="actions"] button:nth-of-type(1)', null, 'Editar'],
  ['[part="actions"] button:nth-of-type(2)', null, 'Eliminar'],
  ['[part="comments"] input', 'aria-label', 'Comentario'],
  ['[part="comments"] button', null, 'Añadir comentario'],
  ['[part="comments"] strong', null, 'Tú'],
])('shows %s (%s) in Spanish as %s', async (selector, attribute, expected) => {
  const timeline = await addSpanishTimeline();
  await addComment(timeline);
  const node = timeline.shadowRoot!.querySelector(selector)!;
  expect(
    attribute ? node.getAttribute(attribute) : node.textContent?.trim(),
  ).toBe(expected);
});

it('stores the default author in English whatever the language', async () => {
  const timeline = await addSpanishTimeline();
  await addComment(timeline);
  expect(timeline.shadowRoot!.querySelector('strong')?.textContent).toBe('Tú');
  expect(JSON.stringify(timeline.events)).toContain('"author":"You"');
});
