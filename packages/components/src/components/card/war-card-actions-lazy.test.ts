import { afterEach, expect, test } from 'vitest';
import { WarCard } from './war-card.js';

afterEach(() => {
  document.body.innerHTML = '';
});

test('actions and results set before the feature loads still take effect', async () => {
  const el = new WarCard();
  const statuses: string[] = [];
  el.addEventListener('war-action-result-change', (event) =>
    statuses.push((event as CustomEvent<{ status: string }>).detail.status),
  );
  el.primaryAction = { id: 'buy', label: 'Buy' };
  el.actionResult = { status: 'success', message: 'Saved' };
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[data-action="buy"]')).not.toBeNull();
  expect(statuses).toEqual(['success']);
});
