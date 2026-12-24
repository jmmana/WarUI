import { afterEach, expect, it, vi } from 'vitest';
import './war-icon-button-group.js';

afterEach(() => document.body.replaceChildren());

it('draws working buttons from items when the app imports only the group', async () => {
  const group = document.createElement('war-icon-button-group');
  group.items = [{ id: 'a', label: 'Bold' }];
  document.body.append(group);
  await group.updateComplete;
  expect(customElements.get('war-icon-button')).toBeDefined();
  const button = group.shadowRoot!.querySelector('war-icon-button')!;
  await vi.waitFor(() => expect(button.shadowRoot?.querySelector('button')).not.toBeNull());
});
