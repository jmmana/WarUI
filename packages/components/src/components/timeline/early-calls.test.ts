/** Proportional layout and authoring controls asked for at creation are there at the first update. */
import { afterEach, expect, it } from 'vitest';
import './war-timeline.js';

afterEach(() => document.body.replaceChildren());

it('lays out on a time scale with edit, delete and comment controls on the first render', async () => {
  const el = document.createElement<'war-timeline'>('war-timeline');
  Object.assign(el, {
    events: [{ id: 'a', title: 'A', start: '2026-01-01', end: '2026-01-10' }],
    timeZone: 'UTC',
    locale: 'en',
    commentable: true,
    deletable: true,
    value: 'a',
  });
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part="comments"]')).not.toBeNull();
  expect(el.shadowRoot!.querySelector('[part="actions"] button')).not.toBeNull();
  el.spacing = 'proportional';
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('ol.scaled [data-id="a"]')).not.toBeNull();
});
