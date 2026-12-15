import { afterEach, expect, it } from 'vitest';
import { WarAlert } from './war-alert.js';

afterEach(() => document.body.replaceChildren());

it('renders the core with no feature loaded', async () => {
  const alert = new WarAlert();
  alert.heading = 'Saved';
  alert.description = 'Your changes are stored.';
  document.body.append(alert);
  await alert.updateComplete;
  const root = alert.shadowRoot!;
  expect(root.textContent).toContain('Saved');
  expect(root.querySelector('[part="action-list"]')).toBeNull();
  expect(alert.showCount).toBe(0);
  expect(alert.isSuppressed()).toBe(false);
});
