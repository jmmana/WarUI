import { afterEach, expect, test, vi } from 'vitest';
import { WarAvatar } from './war-avatar.js';
import { createAvatarDataAdapter, createAvatarTestDriver } from './avatar-integration.js';

afterEach(() => {
  document.body.replaceChildren();
});

test('AVAT-A08-F10 registers a scoped tag and reuses its constructor', () => {
  const registry = customElements;
  const First = WarAvatar.registerAs('team-a-war-avatar', registry);
  expect(WarAvatar.registerAs('team-a-war-avatar', registry)).toBe(First);
  expect(registry.get('team-a-war-avatar')).toBe(First);
  expect(() => WarAvatar.registerAs('invalid', registry)).toThrow(TypeError);
});

test('AVAT-A08-F10 rejects a tag owned by a different component', () => {
  const registry = customElements;
  registry.define('owned-war-avatar', class extends HTMLElement {});
  expect(() => WarAvatar.registerAs('owned-war-avatar', registry)).toThrow(DOMException);
});

test('AVAT-A08-F09 maps nested application fields immutably in both directions', () => {
  type User = { profile: { display: string; photo: string }; state: string };
  const adapter = createAvatarDataAdapter<User>({ name: 'profile.display', src: 'profile.photo' });
  const user: User = { profile: { display: 'Ada', photo: '/ada.png' }, state: 'online' };
  expect(adapter.toAvatar(user)).toEqual({ name: 'Ada', src: '/ada.png' });
  expect(adapter.fromAvatar(user, { name: 'Grace' })).toEqual({
    profile: { display: 'Grace', photo: '/ada.png' }, state: 'online',
  });
  expect(user.profile.display).toBe('Ada');
});

test('AVAT-A08-F12 exposes state and dispatches deterministic keyboard actions', async () => {
  const avatar = new WarAvatar();
  avatar.name = 'Ada Lovelace';
  avatar.interactive = true;
  document.body.append(avatar);
  await avatar.updateComplete;
  const driver = createAvatarTestDriver(avatar);
  expect(driver.read().accessibleName).toBe('Ada Lovelace');
  const listener = vi.fn();
  avatar.addEventListener('war-key', listener);
  driver.interact('key', 'Enter');
  expect(listener).toHaveBeenCalledOnce();
  expect((listener.mock.calls[0]?.[0] as CustomEvent<{ action: string }>).detail.action).toBe('activate');
});

test('AVAT-A08-F01 uses the native custom-element API after registration', async () => {
  const avatar = document.createElement('war-avatar') as WarAvatar;
  avatar.name = 'Ada';
  document.body.append(avatar);
  await avatar.updateComplete;
  expect(avatar.getAttribute('aria-label')).toBe('Ada');
});
