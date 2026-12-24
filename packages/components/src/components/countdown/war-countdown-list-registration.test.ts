import { afterEach, expect, it, vi } from 'vitest';
import './war-countdown-list.js';

afterEach(() => document.body.replaceChildren());

it('draws working countdowns when the app imports only the list', async () => {
  const list = document.createElement('war-countdown-list');
  list.autostart = false;
  list.items = [{ id: 'a', label: 'Alpha', duration: 90_000 }];
  document.body.append(list);
  await list.updateComplete;
  expect(customElements.get('war-countdown')).toBeDefined();
  const countdown = list.shadowRoot!.querySelector('war-countdown')!;
  await vi.waitFor(() => expect(countdown.shadowRoot?.textContent ?? '').toMatch(/\d/));
});
