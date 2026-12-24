import { afterEach, expect, it, vi } from 'vitest';
import './war-avatar-group.js';
import type { WarAvatarGroup } from './war-avatar-group.js';

afterEach(() => document.body.replaceChildren());

it('draws working avatars from items when the app imports only the group', async () => {
  const group = document.createElement('war-avatar-group') as WarAvatarGroup;
  group.items = [{ name: 'Ada Lovelace' }];
  document.body.append(group);
  await group.updateComplete;
  expect(customElements.get('war-avatar')).toBeDefined();
  await vi.waitFor(() => expect(group.querySelector('war-avatar')?.shadowRoot?.textContent).toContain('AL'));
});
