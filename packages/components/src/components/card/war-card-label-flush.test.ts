import { afterEach, expect, test } from 'vitest';
import { WarCard } from './war-card.js';

afterEach(() => document.body.replaceChildren());

test('label-visible renders the label inside the card', async () => {
  const el = new WarCard();
  el.label = 'Profile';
  el.labelVisible = true;
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part="label"]')?.textContent).toBe(
    'Profile',
  );
});

test('label stays hidden by default and flush reflects', async () => {
  const el = new WarCard();
  el.label = 'Profile';
  el.flush = true;
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part="label"]')).toBeNull();
  expect(el.hasAttribute('flush')).toBe(true);
});

test('the host is form associated so labels can target it', () => {
  expect(
    (WarCard as unknown as { formAssociated: boolean }).formAssociated,
  ).toBe(true);
});
